import { photoPalette } from "@/lib/redesign";
import { References } from "./brief";
import { useState } from "react";
import { Box, Ruler, ImagePlus, ArrowRight, Check } from "lucide-react";
import { go, useDemo } from "@/lib/demo";
import { Button } from "../ui/button";
import { Field, form, LinkBtn } from "../common";
import { toast } from "sonner";
import { readPhoto } from "../merchant";
export function Start() {
  const { room, setRoom, arg, detail, live } = useDemo();
  const [photos, setPhotos] = useState(room.references);
  const [photo, setPhoto] = useState(room.photo),
    [busy, setBusy] = useState(false);
  const product = live.find((x) => x.id === Number(arg));
  const [kind, choose] = useState(arg === "photo" ? 2 : product ? 1 : 0);
  const path = product ? "/" + arg + "/" + (detail || 0) : "";
  return (
    <div className="startStudio">
      <div
        className="startScene"
        style={
          kind === 2 && photo ? { backgroundImage: "url(" + photo + ")" } : {}
        }
      >
        <LinkBtn to="A03/example" outline>
          <Box />
          Nümunəyə bax
        </LinkBtn>
      </div>
      <form
        className="stack"
        onSubmit={(e) => {
          const f = form(e);
          if (kind === 0) {
            go("A03/example" + path);
            return;
          }
          if (kind === 2 && !photo)
            return toast.error("Otağın fotosunu seçin.");
          if (
            [f.w, f.d].some((n) => +n < 150 || +n > 2000) ||
            +f.h < 200 ||
            +f.h > 600
          )
            return toast.error(
              "En və uzunluq 150–2000 sm, hündürlük 200–600 sm olmalıdır.",
            );
          setRoom({
            ...room,
            w: +f.w,
            h: +f.h,
            d: +f.d,
            room: f.name,
            photo: kind === 2 ? photo : "",
            references: kind === 2 ? photos : [],
            brief: "",
            ids: product ? [product.id] : [],
          });
          go("A02" + path);
        }}
      >
        <h2>Otağını dizayn et</h2>
        <p>
          {product
            ? product.name + " üçün otaq seçin."
            : "Hazır interyerdə gəzin və ya öz ölçülərinizlə başlayın."}
        </p>
        <div className="kinds">
          {[Box, Ruler, ImagePlus].map((Icon, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={kind === i}
              onClick={() => choose(i)}
            >
              <Icon />
              {["Hazır otaq", "Ölçülərlə başla", "Foto ilə başla"][i]}
              {kind === i && <Check />}
            </button>
          ))}
        </div>
        {kind === 0 ? (
          <p>Qonaq otağı · 5,2 × 4,1 m · 5 mebel</p>
        ) : (
          <>
            {kind === 2 && (
              <>
                <label className="upload">
                  {photos.length ? "Fotoları dəyiş" : "1–4 foto seç"}
                  <input
                    className="sr-only"
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      e.target.value = "";
                      if (!files.length) return;
                      if (files.length > 4)
                        return toast.error("Ən çox 4 foto seçin.");
                      setBusy(true);
                      try {
                        const result = [];
                        const canvas = document.createElement("canvas");
                        canvas.width = canvas.height = 48;
                        const ctx = canvas.getContext("2d");
                        if (!ctx) throw Error();
                        for (const file of files) {
                          const url = await readPhoto(file);
                          const image = new Image();
                          image.src = url;
                          await image.decode();
                          ctx.clearRect(0, 0, 48, 48);
                          ctx.drawImage(image, 0, 0, 48, 48);
                          result.push({
                            url,
                            ...photoPalette(
                              ctx.getImageData(0, 0, 48, 48).data,
                              48,
                              48,
                            ),
                          });
                        }
                        setPhotos(result);
                        setPhoto(result[0].url);
                      } catch {
                        toast.error("5 MB-a qədər JPG, PNG və ya WebP seçin.");
                      } finally {
                        setBusy(false);
                      }
                    }}
                  />
                </label>
                <References
                  photos={photos}
                  current={photo}
                  onSelect={(p) => setPhoto(p.url)}
                />
                <small>
                  Seçdiyiniz fotodan divar və döşəmə rəngləri təxmin edilir.
                  Otağın formasını ölçülərlə qururuq. Fotolar brauzerdə qalır.
                </small>
              </>
            )}
            <Field
              name="name"
              label="Otaq"
              options={[
                "Qonaq otağı",
                "Yemək otağı",
                "Yataq otağı",
                "İş otağı",
              ]}
              value={room.room}
            />
            <div className="three">
              <Field name="w" label="En, sm" type="number" value={room.w} />
              <Field
                name="d"
                label="Uzunluq, sm"
                type="number"
                value={room.d}
              />
              <Field
                name="h"
                label="Hündürlük, sm"
                type="number"
                value={room.h}
              />
            </div>
          </>
        )}
        <Button disabled={busy}>
          {kind ? "Davam et" : "3D studiyanı aç"}
          <ArrowRight />
        </Button>
        {!product && (
          <LinkBtn to="A01/scan" outline>
            Otağı skan et
          </LinkBtn>
        )}
        <LinkBtn to="A03/library" outline>
          Layihələrim
        </LinkBtn>
      </form>
    </div>
  );
}
