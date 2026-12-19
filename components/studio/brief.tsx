import { suggestions } from "@/lib/redesign";
import { walls, floors } from "@/lib/space";
import { useId } from "react";

export function Brief({
  value,
  change,
}: {
  value: string;
  change: (s: string) => void;
}) {
  const id = useId();
  return (
    <div className="designBrief">
      <label htmlFor={id}>Otağı necə görmək istəyirsiniz?</label>
      <textarea
        id={id}
        value={value}
        maxLength={400}
        rows={3}
        placeholder="Məsələn, açıq divarlar, yaşıl divan və isti axşam işığı"
        onChange={(e) => change(e.target.value)}
      />
      <div>
        {suggestions.map((s, i) => (
          <button
            key={s}
            type="button"
            aria-pressed={s === value}
            onClick={() => change(s === value ? "" : s)}
          >
            {["Açıq tonlar", "Oxu guşəsi", "Yataq otağı", "Yemək otağı"][i]}
          </button>
        ))}
      </div>
      <small>
        Demo açar sözlərə, ölçülərə və büdcəyə əsasən kataloqdan mebel seçir. AI
        hələ qoşulmayıb.
      </small>
    </div>
  );
}

export type Reference = { url: string; wall: number; floor: number };
export function References({
  photos,
  current,
  onSelect,
}: {
  photos: Reference[];
  current: string;
  onSelect: (photo: Reference) => void;
}) {
  const photo = photos.find((x) => x.url === current);
  if (!photo) return null;
  return (
    <div className="photoStrip">
      {photos.length > 1 && (
        <div>
          {photos.map((x, i) => (
            <button
              key={i}
              type="button"
              aria-label={i + 1 + "-ci foto"}
              aria-pressed={current === x.url}
              style={{ backgroundImage: "url(" + x.url + ")" }}
              onClick={() => onSelect(x)}
            />
          ))}
        </div>
      )}
      <small>
        <i style={{ background: walls[photo.wall] }} />
        Divar
        <i style={{ background: floors[photo.floor] }} />
        Döşəmə · fotoya yaxın rənglər
      </small>
    </div>
  );
}
