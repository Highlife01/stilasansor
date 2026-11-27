import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import fs from "node:fs";
import path from "node:path";
import Mailbox from "@/components/admin/mail/Mailbox";
import { SafirMailModuleView } from "@/components/admin/SafirMailModuleView";
import { extractRecipientTokens, parseRecipientTokens } from "@/components/admin/mail/compose";
import { submitPublicLead } from "@/lib/adminStorage";

describe("Stil Asansör SafirMail UI, Compose & Security Regression Suite", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("sets data-panel='read' on initialComposePrefill so mobile compose pane remains visible", async () => {
    const { container } = render(
      <Mailbox
        userEmail="info@stilasansor.com.tr"
        accounts={[
          {
            id: "mail-01",
            displayName: "Stil Asansör",
            email: "info@stilasansor.com.tr",
            enabled: true,
          },
        ]}
        canAddAccount={true}
        initialComposePrefill={{
          to: "musteri@example.com",
          subject: "Re: Asansör Teklifi",
          body: "<p>Merhaba</p>",
          key: 12345,
        }}
        onLogout={() => undefined}
        loadList={async () => ({ messages: [], nextCursor: null, unseen: 0, total: 0 })}
        loadMessage={async () => ({
          uid: 1,
          subject: "Test",
          from: "Stil",
          fromEmail: "info@stilasansor.com.tr",
          to: "musteri@example.com",
          cc: "",
          toEmails: ["musteri@example.com"],
          ccEmails: [],
          messageId: "<1@stilasansor.com.tr>",
          date: new Date().toISOString(),
          seen: true,
          flagged: false,
          attachments: [],
          html: "<p>Test</p>",
        })}
        sendMail={async () => ({ ok: true, stored: true, accepted: ["musteri@example.com"], rejected: [] })}
        setSeen={async () => undefined}
        setFlagged={async () => undefined}
        deleteMessage={async () => ({ ok: true, permanent: false })}
        moveMessage={async () => undefined}
        loadDrafts={async () => []}
        saveDraft={async () => undefined}
        deleteDraft={async () => undefined}
        downloadFile={async () => undefined}
        uploadFile={async () => ({ id: "att-1", filename: "test.pdf", contentType: "application/pdf", size: 10 })}
        removeUpload={async () => undefined}
        addAccount={async (input) => ({ id: "m-2", displayName: input.displayName, email: input.email })}
        renameAccount={async (id, displayName) => ({ id, displayName, email: "info@stilasansor.com.tr" })}
      />
    );

    await waitFor(() => {
      const ws = container.querySelector(".workspace");
      expect(ws?.getAttribute("data-panel")).toBe("read");
    });
    expect(screen.getByDisplayValue("Re: Asansör Teklifi")).toBeInTheDocument();
  });

  it("opens SafirMailModuleView preview mode cleanly without orphaned scheduled cron triggers", async () => {
    render(<SafirMailModuleView />);
    const previewBtn = await screen.findByRole("button", { name: /SafirMail Arayüzünü Önizle/i });
    fireEvent.click(previewBtn);

    expect(await screen.findByText(/Önizleme Modu:/i)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole("button", { name: /^Yeni ileti$/i })[0]);
    expect(screen.queryByRole("button", { name: /Zamanla/i })).not.toBeInTheDocument();
  });

  it("splits glued recipient emails cleanly for compose chips", () => {
    const tokens = extractRecipientTokens("info@stilasansor.com.trteklif@firma.com");
    expect(tokens).toEqual(["info@stilasansor.com.tr", "teklif@firma.com"]);
    expect(parseRecipientTokens(tokens.join(" ")).map((item) => item.email)).toEqual([
      "info@stilasansor.com.tr",
      "teklif@firma.com",
    ]);
  });

  it("dispatches submitPublicLead to /api/public-lead when configured in browser mode", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        id: "STL-2026-TEST01",
        messageId: "STL-2026-TEST01",
        trackingPin: "AB12CD",
        date: "27.11.2026 22:00",
        mailNotified: true,
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("VITE_PUBLIC_LEAD_ENDPOINT", "/api/public-lead");

    const res = await submitPublicLead({
      kind: "contact",
      customerName: "Ahmet Yilmaz",
      phone: "05446751651",
      email: "ahmet@firma.com",
      city: "Adana",
      productType: "Asansör Keşif",
      dimensions: "8 Durak",
      subject: "Bilgi Talebi",
      message: "Keşif talep ediyorum",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe("/api/public-lead");
    expect(res.ok).toBe(true);
    expect(res.id).toBe("STL-2026-TEST01");
  });

  it("includes Firebase Auth and Google OAuth domains in firebase.json CSP frame-src", () => {
    const firebaseJson = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "firebase.json"), "utf8"));
    const globalHeaders = firebaseJson.hosting.headers.find((h: { source: string }) => h.source === "**");
    const csp = globalHeaders.headers.find((h: { key: string }) => h.key === "Content-Security-Policy")?.value || "";
    expect(csp).toContain("https://*.firebaseapp.com");
    expect(csp).toContain("https://accounts.google.com");
    expect(csp).toContain("blob:");
  });
});
