import { describe, expect, it } from "vitest";
import { upgradeLegacyKeys } from "@/lib/legacyFieldMigration";

describe("Eski alan adı → asansör alan adı dönüşümü", () => {
  it("teklif kaydını ve iç içe satır kalemlerini dönüştürür", () => {
    const legacy = {
      id: "TKF-1",
      glassType: "MRL Dişlisiz Yolcu Asansörü",
      thickness: "1.0 m/sn",
      totalArea: 3,
      scrapM2: 1,
      rackNo: "SHP-02",
      lines: [
        {
          id: "line-1",
          glassType: "MRL Dişlisiz Yolcu Asansörü",
          widthMm: 1600,
          qty: 2,
          m2: 2,
          edgeWork: "Rodaj",
          tempered: true,
          holesCount: 1,
          laminatedOrIgu: "MRL VVVF",
          wastePct: 5,
          unitPrice: 125000,
          lineTotal: 250000,
        },
      ],
      revisions: [{ version: 1, previousArea: 2, previousTotal: 100 }],
    };

    const out = upgradeLegacyKeys(legacy) as Record<string, unknown> & {
      lines: Record<string, unknown>[];
      revisions: Record<string, unknown>[];
    };

    expect(out.productType).toBe("MRL Dişlisiz Yolcu Asansörü");
    expect(out.specification).toBe("1.0 m/sn");
    expect(out.totalQty).toBe(3);
    expect(out.scrapQty).toBe(1);
    expect(out.palletNo).toBe("SHP-02");
    expect(out).not.toHaveProperty("glassType");
    expect(out).not.toHaveProperty("totalArea");

    const line = out.lines[0];
    expect(line.serviceScope).toBe("Standart"); // Rodaj → Standart
    expect(line.upsRescue).toBe(true);
    expect(line.extraStops).toBe(1);
    expect(line.controlSystem).toBe("MRL VVVF");
    expect(line.unitPrice).toBe(125000);
    expect(line).not.toHaveProperty("m2");
    expect(line).not.toHaveProperty("wastePct");
    expect(line).not.toHaveProperty("edgeWork");

    expect(out.revisions[0].previousQty).toBe(2);
  });

  it("fiyat kartındaki m2Price alanını unitPrice yapar, yeni ad varsa ezmez", () => {
    expect(upgradeLegacyKeys({ id: "p", m2Price: 500 })).toEqual({ id: "p", unitPrice: 500 });
    expect(upgradeLegacyKeys({ id: "p", m2Price: 500, unitPrice: 900 })).toEqual({
      id: "p",
      unitPrice: 900,
    });
  });

  it("kalite kontrol alanlarını asansör adlarına çevirir", () => {
    const out = upgradeLegacyKeys({
      opticalSurfaceOk: true,
      temperStressOk: false,
      sealantArgonOk: true,
    });
    expect(out).toEqual({ surfaceOk: true, chassisWeldOk: false, safetyDeviceOk: true });
  });

  it("girdiyi değiştirmez ve primitive değerleri olduğu gibi döndürür", () => {
    const input = { glassType: "x" };
    upgradeLegacyKeys(input);
    expect(input).toEqual({ glassType: "x" });
    expect(upgradeLegacyKeys(null)).toBeNull();
    expect(upgradeLegacyKeys("metin")).toBe("metin");
  });
});
