import { REGIONS, REGION_PREFIX, settlements } from "../data/settlements";

// <option> list for every settlement <select>, grouped by region. In filters,
// `withRegions` adds a "whole region" choice at the top of each group.
export function SettlementOptions({ withRegions = false }: { withRegions?: boolean }) {
  return (
    <>
      {REGIONS.map((region) => (
        <optgroup key={region} label={region}>
          {withRegions && <option value={`${REGION_PREFIX}${region}`}>כל {region}</option>}
          {settlements
            .filter((s) => s.region === region)
            .map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
        </optgroup>
      ))}
    </>
  );
}
