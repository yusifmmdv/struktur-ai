import { Brief, References } from "./studio/brief";
import { Start } from "./studio/start";
import { Box } from "lucide-react";
import { go, option, useDemo } from "@/lib/demo";
import { toast } from "sonner";
import { Title, form, Field, LinkBtn } from "./common";
import { Button } from "./ui/button";
export function Room() {
  const {
    screen,
    room,
    setRoom,
    data,
    live: products,
    arg,
    detail,
  } = useDemo();
  if (screen === "A01") return <Start />;
  const live = products.map((x) =>
    x.id === Number(arg) ? option(x, x.colors[Number(detail)] || x.color) : x,
  );
  const rows = live.filter((x) => room.ids.includes(x.id));
  const total = rows.reduce((a, x) => a + x.price, 0);
  const fits = live.filter(
    (x) =>
      Math.min(x.w, x.d) <= Math.min(room.w, room.d) &&
      Math.max(x.w, x.d) <= Math.max(room.w, room.d) &&
      x.h <= room.h,
  );
  const photo = (
    <div
      className="roomphoto"
      style={room.photo ? { backgroundImage: "url(" + room.photo + ")" } : {}}
    >
      <span>{room.photo ? "Otaq fotosu" : "Nümunə otaq"}</span>
    </div>
  );
  return (
    <>
      <Title
        title="Dizayn seçimləri"
        sub="Mebelləri indi və ya studiyada əlavə edə bilərsiniz."
      />
      <div className="split">
        <div className="stack">
          {photo}
          <References
            photos={room.references}
            current={room.photo}
            onSelect={(p) => setRoom({ ...room, photo: p.url })}
          />
          <h3>
            {room.room} · {room.w} × {room.d} × {room.h} sm
          </h3>
        </div>{" "}
        <form
          className="box stack"
          onSubmit={(e) => {
            const f = form(e);
            const ids = room.ids.filter((id) => fits.some((x) => x.id === id));
            if (ids.length !== room.ids.length || total > +f.budget)
              return toast.error("Büdcəyə və ölçüyə uyğun məhsul seçin.");
            setRoom({
              ...room,
              ids,
              budget: +f.budget,
              style: f.style || room.style,
              tone: f.tone || room.tone,
            });
            go("A03/new/" + (arg || "none") + "/" + (detail || 0));
          }}
        >
          <Brief
            value={room.brief}
            change={(brief) => setRoom({ ...room, brief })}
          />
          <h3>Üslub və büdcə</h3>
          <Field
            type="number"
            name="budget"
            label="Büdcə, ₼"
            value={room.budget}
          />
          {!room.photo && (
            <div className="pair">
              <Field
                label="Üslub"
                name="style"
                options={["Minimal", "Klassik", "Skandinaviya"]}
                value={room.style}
              />
              <Field
                label="Rəng"
                name="tone"
                options={["Təbii ağac", "Açıq", "Tünd"]}
                value={room.tone}
              />
            </div>
          )}
          <b>Məhsulları seçin · {total} ₼</b>
          <div className="choices">
            {live.map((x) => (
              <label key={x.id}>
                <input
                  type="checkbox"
                  disabled={!fits.includes(x) && !room.ids.includes(x.id)}
                  checked={room.ids.includes(x.id)}
                  onChange={(e) =>
                    setRoom({
                      ...room,
                      ids: e.target.checked
                        ? [...room.ids, x.id]
                        : room.ids.filter((id) => id !== x.id),
                    })
                  }
                />
                {x.name} · {x.price} ₼ {!fits.includes(x) && "· uyğun deyil"}
              </label>
            ))}
          </div>
          <button
            type="button"
            className="under"
            onClick={() => {
              const ids = fits
                .filter((x) => data.saved.includes(x.id))
                .map((x) => x.id);
              if (!ids.length) return toast("Uyğun seçilmiş məhsul yoxdur.");
              setRoom({
                ...room,
                ids: Array.from(new Set([...room.ids, ...ids])),
              });
            }}
          >
            + Seçilmişlərdən əlavə et
          </button>
          <Button>
            <Box />
            {room.brief.trim() ? "Dizaynı 3D-də yarat" : "3D studiyanı aç"}
          </Button>
          <LinkBtn outline to={room.photo ? "A01/photo" : "A01"}>
            Geri
          </LinkBtn>
        </form>
      </div>
    </>
  );
}
