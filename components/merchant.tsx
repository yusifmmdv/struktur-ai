import { useState } from "react";
import NumberFlow from "@number-flow/react";
import {
  LayoutDashboard,
  Package,
  Plus,
  Tags,
  MessagesSquare,
  Store,
  Settings,
  LifeBuoy,
  LogOut,
  Menu,
  ArrowUpRight,
  ArrowRight,
} from "lucide-react";
import {
  option,
  options,
  date,
  go,
  useDemo,
  stocks,
  type Product,
} from "@/lib/demo";
import { titles } from "@/lib/screens";
import {
  Brand,
  Field,
  form,
  LinkBtn,
  Mini,
  Notice,
  Photo,
  Pick,
  Title,
} from "./common";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { Support } from "./profile";
const pages = ["S01", "S02", "S03", "S05", "S06", "S08", "S09", "S10"];
const icons = [
  LayoutDashboard,
  Package,
  Plus,
  Tags,
  MessagesSquare,
  Store,
  Settings,
  LifeBuoy,
];
const labels = [
  "İcmal",
  "Məhsullar",
  "Yeni məhsul",
  "Qiymət və stok",
  "Sorğular",
  "Mağaza profilim",
  "Parametrlər",
  "Dəstək",
];
export function Merchant() {
  const { screen, data, shop, inbox, mine, arg, detail } = useDemo();
  const unread = inbox.filter((x) => !x.reply && !x.closed).length;
  const index = pages.indexOf(screen);
  const section =
    (
      { S04: "S02", S07: "S06", S11: "S05", S12: "S06" } as Record<
        string,
        string
      >
    )[screen] || screen;
  const menu = (
    <nav className="sidemenu" aria-label="Mağaza bölmələri">
      {pages.map((code, i) => {
        const Icon = icons[i];
        return (
          <button
            key={code}
            aria-current={section === code ? "page" : undefined}
            onClick={() => go(code)}
          >
            <Icon />
            {labels[i]}
            {code === "S06" && !!unread && <b>{unread}</b>}
          </button>
        );
      })}
      <button onClick={() => go("L06")}>
        <LogOut />
        Çıxış
      </button>
    </nav>
  );
  const updated = mine.find((x) => x.id === Number(arg)) || mine[0];
  const last = option(updated, updated.colors[Number(detail) || 0]);
  return (
    <div className="dashboard">
      <div className="rail">
        <Brand />
        <small>Mağaza paneli</small>
        {menu}
        <button className="under" onClick={() => go("P01")}>
          Ekran xəritəsi
        </button>
      </div>
      <div className="desk">
        <div className="topline">
          <div>
            <b>{shop.name}</b>
            <small>　/　{shop.city}</small>
          </div>
          <div className="row desktop">
            <button onClick={() => go("C07/" + data.sid)}>Vitrinə bax ↗</button>
            <button onClick={() => go("S06")}>Sorğular ({unread})</button>
            <LinkBtn to="S03">
              <Plus />
              Məhsul əlavə et
            </LinkBtn>
          </div>
          <button className="mobile" onClick={() => go("menu")}>
            Menyu <Menu />
          </button>
        </div>
        <main className="work">
          <Title
            title={
              screen === "menu"
                ? "Mağaza menyusu"
                : index === -1
                  ? titles[screen]
                  : labels[index]
            }
          />
          {screen === "menu" && (
            <>
              {menu}
              <div className="row">
                <LinkBtn to={"C07/" + data.sid}>Vitrinə bax</LinkBtn>
                <LinkBtn to="P01" outline>
                  Ekran xəritəsi
                </LinkBtn>
              </div>
            </>
          )}
          {screen === "S01" && (
            <>
              <div className="metrics">
                {[
                  mine.filter((x) => x.status === "Aktiv").length,
                  mine
                    .filter((x) => x.status === "Aktiv")
                    .flatMap(options)
                    .filter((x) => x.stock !== stocks[0]).length,
                  unread,
                ].map((n, i) => (
                  <button
                    key={i}
                    onClick={() =>
                      go(["S02/active", "S05/check", "S06/new"][i])
                    }
                  >
                    <span>
                      {["Aktiv məhsul", "Stok yoxlanışı", "Yeni sorğu"][i]}
                      <ArrowUpRight />
                    </span>
                    <b>
                      <NumberFlow value={n} />
                    </b>
                  </button>
                ))}
              </div>
              <Title title="Son sorğular">
                <LinkBtn to="S06" outline>
                  Hamısına bax
                </LinkBtn>
              </Title>
              <Inbox />
              <div className="row">
                <LinkBtn to="S05">Stoku yenilə</LinkBtn>
                <LinkBtn to="S03" outline>
                  <Plus />
                  Məhsul əlavə et
                </LinkBtn>
              </div>
            </>
          )}
          {screen === "S02" && <Inventory />}
          {(screen === "S03" || screen === "S04") && <Editor />}
          {screen === "S05" && <Prices />}
          {screen === "S06" && <Inbox />}
          {(screen === "S07" || screen === "S12") && <Answer />}
          {(screen === "S08" || screen === "S09") && <SettingsForm />}
          {screen === "S10" && <Support seller />}
          {screen === "S11" && (
            <div className="box stack">
              <h3>Dəyişikliklər saxlanıldı</h3>
              <Mini x={last} to={"S04/" + last.id} />
              <p>
                {last.color} · {last.stock} · {last.updated}
              </p>
              <div className="row">
                <LinkBtn to="S05">Siyahıya qayıt</LinkBtn>
                <LinkBtn to="S01" outline>
                  İcmal
                </LinkBtn>
              </div>
            </div>
          )}
        </main>
      </div>
      <nav
        className="mobile bottom merchantBottom"
        aria-label="Mağaza panelinin mobil menyusu"
      >
        {[0, 1, 3, 4].map((i) => {
          const Icon = icons[i];
          return (
            <button
              key={i}
              aria-current={section === pages[i] ? "page" : undefined}
              onClick={() => go(pages[i])}
            >
              <Icon />
              {i === 3 ? "Stok" : labels[i]}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
function Inventory() {
  const { mine, arg } = useDemo();
  const [q, search] = useState(""),
    [type, pick] = useState(""),
    [status, select] = useState(arg === "active" ? "Aktiv" : "");
  const rows = mine.filter(
    (x) =>
      (!type || type === x.type) &&
      (!status || status === x.status) &&
      (x.name + " " + x.code)
        .toLocaleLowerCase("az")
        .includes(q.toLocaleLowerCase("az")),
  );
  return (
    <>
      <div className="three">
        <label>
          Ad və ya kod
          <Input
            type="search"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <Pick
          label="Kateqoriya"
          values={mine.map((x) => x.type)}
          value={type}
          set={pick}
        />
        <Pick
          label="Status"
          values={mine.map((x) => x.status)}
          value={status}
          set={select}
        />
      </div>
      <div className="records">
        {rows.map((x) => (
          <div key={x.id}>
            <Mini x={x} to={"S04/" + x.id} />
            <small>{x.code}</small>
            <span>{x.color}</span>
            <span className="status">
              {x.status === "Aktiv" ? x.stock : x.status}
            </span>
            <LinkBtn outline to={"S04/" + x.id}>
              Redaktə et
            </LinkBtn>
          </div>
        ))}
        {!rows.length && <p>Nəticə tapılmadı.</p>}
      </div>
      <LinkBtn to="S03">
        <Plus />
        Yeni məhsul
      </LinkBtn>
    </>
  );
}
export async function readPhoto(file: File) {
  if (
    !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
    file.size > 5 * 1024 * 1024
  )
    throw Error("Foto");
  const bitmap = await createImageBitmap(file);
  try {
    const ratio = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("Foto");
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", 0.86);
  } finally {
    bitmap.close();
  }
}
function Editor() {
  const { screen, arg, data, mine, save, shop } = useDemo();
  const edit = screen === "S04";
  const p = edit
    ? arg
      ? mine.find((x) => x.id === Number(arg))
      : mine[0]
    : undefined;
  const [photos, images] = useState(p?.photos || []);
  const [busy, wait] = useState(false);
  const [error, fail] = useState(false);
  const [draft, change] = useState<Record<string, string>>({});
  if (edit && !p)
    return (
      <Notice
        title="403 · Giriş məhduddur"
        note="Yalnız öz mağazanızın məhsulunu dəyişə bilərsiniz."
      >
        <LinkBtn to="S02">Siyahıya qayıt</LinkBtn>
      </Notice>
    );
  function submit(e: React.FormEvent<HTMLFormElement>) {
    const f = form(e);
    if (
      !f.name.trim() ||
      !f.code.trim() ||
      ![f.w, f.d, f.h, f.price].every((n) => Number(n) > 0) ||
      ((!p || p.photos.length > 0) && !photos.length) ||
      !f.color.trim() ||
      !f.material.trim() ||
      !f.delivery.trim() ||
      !f.warranty.trim() ||
      !f.rights
    ) {
      change(f);
      fail(true);
      return;
    }
    if (mine.some((x) => x.id !== p?.id && x.code === f.code.trim()))
      return toast.error("Bu kod artıq istifadə olunur.");
    const colors = Array.from(
      new Set(
        f.color
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      ),
    );
    if (!colors.length) return toast.error("Rəngi daxil edin.");
    const product: Product = {
      id: p?.id ?? data.products.length,
      sid: data.sid,
      shop: shop.name,
      type: f.type,
      name: f.name.trim() + " · " + f.type,
      code: f.code.trim(),
      room: f.room,
      w: +f.w,
      d: +f.d,
      h: +f.h,
      size: [f.w, f.d, f.h].join(" × ") + " sm",
      material: f.material,
      color: colors[0],
      colors,
      variants: p?.variants?.filter((v) => colors.slice(1).includes(v.color)),
      price: +f.price,
      delivery: f.delivery,
      warranty: f.warranty,
      desc: f.desc,
      photos,
      pic: p?.pic ?? 0,
      stock: f.stock,
      status: p?.status ?? "Yoxlamada",
      updated: date(),
    };
    if (
      save({
        products: p
          ? data.products.map((x) => (x.id === p.id ? product : x))
          : [...data.products, product],
      })
    ) {
      toast.success("Məhsul saxlanıldı");
      go(product.status === "Aktiv" ? "S02" : "E07/" + product.id);
    }
  }
  if (error)
    return (
      <Notice
        title="Natamam məlumat"
        note="Adı, kodu, şəkli, materialı, rəngi, çatdırılma və zəmanəti, müsbət ölçüləri və qiyməti daxil edin. Foto hüquqlarını təsdiqləyin."
      >
        <Button onClick={() => fail(false)}>Formaya qayıt</Button>
      </Notice>
    );
  const field = (
    label: string,
    name: string,
    value?: string | number,
    options?: string[],
    type?: string,
  ) => (
    <Field {...{ label, name, value: draft[name] ?? value, options, type }} />
  );
  return (
    <form className="stack box" noValidate onSubmit={submit}>
      <h3>01　Məhsul haqqında</h3>
      <div className="pair">
        {field("Məhsulun adı", "name", p?.name.split(" · ")[0])}
        {field(
          "Kateqoriya",
          "type",
          p?.type,
          Array.from(new Set(data.products.map((x) => x.type))),
        )}
        {field("Məhsul kodu", "code", p?.code)}
        {field("Material", "material", p?.material)}
        {field("Otaq", "room", p?.room, [
          "Qonaq otağı",
          "Yemək otağı",
          "Yataq otağı",
          "İş otağı",
          "Digər",
        ])}
        {field("Qısa təsvir", "desc", p?.desc)}
      </div>
      <div className="thumbs">
        {!photos.length && p && <Photo x={p} />}
        {photos.map((src, i) => (
          <button
            key={i}
            type="button"
            style={{
              backgroundImage: "url(" + src + ")",
              backgroundSize: "cover",
            }}
            onClick={() => images(photos.filter((_, n) => n !== i))}
          >
            <span className="bg-white p-1">Sil</span>
          </button>
        ))}
      </div>
      <label>
        Foto əlavə et · JPG, PNG, WebP · 5 MB-a qədər
        <Input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={async (e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            wait(true);
            try {
              images([...photos, ...(await Promise.all(files.map(readPhoto)))]);
            } catch {
              toast.error("Faylın formatını və ölçüsünü yoxlayın.");
            } finally {
              wait(false);
            }
          }}
        />
      </label>
      <label className="row">
        <input
          type="checkbox"
          name="rights"
          defaultChecked={!!p || !!draft.rights}
        />
        Şəkillərdən istifadə hüququm var
      </label>
      <h3>02　Variant və satış məlumatı</h3>
      <div className="three">
        {field("En, sm", "w", p?.w, undefined, "number")}
        {field("Dərinlik, sm", "d", p?.d, undefined, "number")}
        {field("Hündürlük, sm", "h", p?.h, undefined, "number")}
      </div>
      <div className="pair">
        {field("Rənglər (vergüllə)", "color", p?.colors.join(", "))}
        {field("Qiymət, ₼", "price", p?.price, undefined, "number")}
        {field("Stok", "stock", p?.stock, stocks)}
        {field("Çatdırılma", "delivery", p?.delivery || "2–5 gün")}
        {field("Zəmanət", "warranty", p?.warranty || "12 ay")}
      </div>
      <div className="row">
        <Button disabled={busy}>
          {edit ? "Yadda saxla" : "Yoxlamaya göndər"}
        </Button>
        <LinkBtn to="S02" outline>
          Ləğv et
        </LinkBtn>
        {p?.status === "Aktiv" && (
          <LinkBtn to={"C03/" + p.id} outline>
            Məhsulu göstər
          </LinkBtn>
        )}
      </div>
    </form>
  );
}
function Prices() {
  const { mine, save, data, arg } = useDemo();
  const rows = mine
    .flatMap(options)
    .filter(
      (x) => x.status === "Aktiv" && (arg !== "check" || x.stock !== stocks[0]),
    );
  return (
    <form
      onSubmit={(e) => {
        const f = form(e);
        const updates = rows.filter(
          (x) =>
            x.price !== +f["price" + x.key] || x.stock !== f["stock" + x.key],
        );
        if (!updates.length) return toast("Dəyişiklik edilməyib.");
        const products = data.products.map((x) => {
          const changes = updates.filter((y) => y.id === x.id);
          if (!changes.length) return x;
          const [base, ...variants] = options(x).map((v) => ({
            color: v.color,
            price: v.price,
            stock: v.stock,
            updated: v.updated,
            ...(changes.some((y) => y.key === v.key)
              ? {
                  price: +f["price" + v.key],
                  stock: f["stock" + v.key],
                  updated: date(),
                }
              : {}),
          }));
          return { ...x, ...base, variants };
        });
        if (save({ products }))
          go("S11/" + updates[0].id + "/" + updates[0].index);
      }}
    >
      <div className="records">
        {rows.map((x) => (
          <div key={x.key}>
            <Mini x={x} to={"S04/" + x.id} />
            <span>{x.color}</span>
            <Field
              name={"price" + x.key}
              label="Qiymət, ₼"
              type="number"
              value={x.price}
            />
            <Field
              name={"stock" + x.key}
              label="Stok"
              value={x.stock}
              options={stocks}
            />
            <small>{x.updated}</small>
          </div>
        ))}
        {!rows.length && <p>Yoxlanılacaq məhsul yoxdur.</p>}
      </div>
      <div className="row">
        {!!rows.length && <Button>Yadda saxla</Button>}
        <LinkBtn to={arg ? "S05" : "S01"} outline>
          {arg ? "Hamısına bax" : "İmtina et"}
        </LinkBtn>
      </div>
    </form>
  );
}
function Inbox() {
  const { inbox, all, screen, arg } = useDemo();
  const [tab, pick] = useState(arg === "new" ? 1 : 0);
  const rows = inbox
    .filter((r) => !tab || (tab === 1 ? !r.reply && !r.closed : !!r.reply))
    .slice(0, screen === "S01" ? 3 : undefined);
  return (
    <>
      {screen === "S06" && (
        <div className="row">
          {["Hamısı", "Yeni", "Cavab verilib"].map((x, i) => (
            <button
              key={x}
              className="chip"
              aria-pressed={tab === i}
              onClick={() => pick(i)}
            >
              {x}
            </button>
          ))}
        </div>
      )}
      <div className="records">
        {rows.map((r) => (
          <div key={r.no}>
            <b>#{r.no}</b>
            <Mini x={option(all[r.id], r.variant)} to={"S04/" + r.id} />
            <span>{r.variant}</span>
            <small>{r.date}</small>
            <span className="status">
              {r.closed ? "Bağlanıb" : r.reply ? "Cavab verilib" : "Yeni"}
            </span>
            <LinkBtn
              outline
              to={(r.reply || r.closed ? "S12/" : "S07/") + r.no}
            >
              {r.reply || r.closed ? "Bax" : "Cavab yaz"}
            </LinkBtn>
          </div>
        ))}
        {!rows.length && <p>Bu bölmədə sorğu yoxdur.</p>}
      </div>
    </>
  );
}
function Answer() {
  const { inbox, all, arg, data, save, screen } = useDemo();
  const sent = screen === "S12";
  const r = arg
    ? inbox.find((x) => x.no === +arg)
    : inbox.find((x) => (sent ? x.reply : !x.reply && !x.closed));
  if (!r)
    return (
      <Notice title="Sorğu tapılmadı" note="Mağazanın sorğularına qayıdın.">
        <LinkBtn to="S06">Sorğular</LinkBtn>
      </Notice>
    );
  const p = option(all[r.id], r.variant);
  return (
    <div className="box stack">
      <h3>
        #{r.no} · {p.name} · {r.variant}
      </h3>
      <small>
        {p.code} · {p.size} · {p.price} ₼
      </small>
      <b>{r.question}</b>
      <p>{r.note}</p>
      {r.reply || r.closed || sent ? (
        <>
          {r.reply && (
            <>
              <b>
                {r.reply.price} ₼ · {r.reply.stock} · {r.reply.delivery}
              </b>
              <p>{r.reply.text}</p>
            </>
          )}
          {r.closed && <p>Sorğu bağlanıb.</p>}
          <div className="row">
            <LinkBtn to="S06">Sorğulara qayıt</LinkBtn>
            <LinkBtn to="S01" outline>
              İcmal
            </LinkBtn>
          </div>
        </>
      ) : (
        <form
          className="stack"
          onSubmit={(e) => {
            const f = form(e);
            const reply = {
              price: +f.price,
              stock: f.stock,
              delivery: f.delivery,
              text: f.text,
              date: date(),
            };
            if (
              save({
                requests: data.requests.map((x) =>
                  x.no === r.no ? { ...x, reply } : x,
                ),
              })
            )
              go("S12/" + r.no);
          }}
        >
          <div className="pair">
            <Field label="Stok" name="stock" options={stocks} value={p.stock} />
            <Field
              label="Cari qiymət, ₼"
              type="number"
              name="price"
              value={p.price}
            />
          </div>
          <Field label="Çatdırılma" name="delivery" value={p.delivery} />
          <Field type="area" label="Cavab" name="text" />
          <div className="row">
            <Button>
              Cavabı göndər <ArrowRight />
            </Button>
            <LinkBtn to="S06" outline>
              Geri
            </LinkBtn>
          </div>
        </form>
      )}
    </div>
  );
}
function SettingsForm() {
  const { shop, screen, data, save } = useDemo();
  const settings = screen === "S09";
  const labels: Record<string, string> = settings
    ? { owner: "Ad və soyad", role: "Rol", language: "Dil" }
    : {
        name: "Mağaza adı",
        city: "Şəhər",
        address: "Ünvan",
        time: "İş saatları",
        phone: "Telefon",
        email: "İş e-poçtu",
        delivery: "Çatdırılma şərtləri",
        about: "Haqqımızda",
      };
  return (
    <form
      className="box stack"
      onSubmit={(e) => {
        const f = form(e);
        const next = {
          ...shop,
          ...f,
          notify: settings ? !!f.notify : shop.notify,
        };
        if (
          save({
            stores: data.stores.map((s, i) => (data.sid === i ? next : s)),
          })
        )
          toast.success("Dəyişikliklər saxlanıldı");
      }}
    >
      <div className="pair">
        {Object.entries(labels).map(([k, v]) => (
          <Field
            key={k}
            label={v}
            name={k}
            value={String(shop[k as keyof typeof shop])}
            type={k === "email" ? "email" : "text"}
            options={
              k === "language"
                ? ["Azərbaycan dili"]
                : k === "role"
                  ? ["Mağaza sahibi", "Menecer"]
                  : undefined
            }
          />
        ))}
      </div>
      {settings && (
        <label className="row">
          <input type="checkbox" name="notify" defaultChecked={shop.notify} />
          Yeni sorğu bildirişləri
        </label>
      )}
      <div className="row">
        <Button>Yadda saxla</Button>
        <LinkBtn outline to={settings ? "L04/shop" : "S01"}>
          {settings ? "Şifrəni dəyiş" : "Geri"}
        </LinkBtn>
      </div>
    </form>
  );
}
