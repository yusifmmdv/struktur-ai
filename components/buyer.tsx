import { useState } from "react";
import {
  ArrowRight,
  MapPin,
  Box,
  Truck,
  ShieldCheck,
  ZoomIn,
} from "lucide-react";
import {
  option,
  go,
  useDemo,
  stocks,
  date,
  sample,
  type Inquiry,
} from "@/lib/demo";
import {
  Card,
  Cards,
  Photo,
  Mini,
  AddToCart,
  Compare,
  Save,
  Title,
  Pick,
  Notice,
  All,
  LinkBtn,
  Field,
  form,
} from "./common";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { catalog } from "./catalog";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { Measurements } from "./measurements";
export function ProductView() {
  const { live, arg, setRoom, room, detail } = useDemo();
  const p = live.find((x) => x.id === Number(arg || 0));
  const [variant, choose] = useState(Number(detail) || 0);
  const [image, select] = useState(0);
  const [zoom, setZoom] = useState(false);
  if (!p)
    return (
      <Notice title="Məhsul tapılmadı" note="Kataloqdan başqa məhsul seçin.">
        <All />
      </Notice>
    );
  const color = p.colors[variant] || p.color;
  const { price, stock: status, updated } = option(p, color);
  const route = p.id + "/" + variant;
  const picture = (
    <div
      className={
        "gallery hue" + (color === "Ağ" ? 1 : color === "Qara" ? 2 : 0)
      }
    >
      <Photo x={p} index={image} />
    </div>
  );
  return (
    <>
      <div className="trail">
        <button onClick={() => go("C02")}>Mebellər</button> /{" "}
        <button onClick={() => catalog({ type: p.type })}>{p.type}</button> /{" "}
        {p.name}
      </div>
      <div className="split">
        <div>
          <div className="relative">
            <button
              className="w-full"
              aria-label="Şəkli böyüt"
              onClick={() => setZoom(true)}
            >
              {picture}
              <ZoomIn className="absolute bottom-5 right-5" />
            </button>
            <Save x={p} />
          </div>
          <div className="thumbs">
            {Array.from({ length: Math.max(p.photos.length, 1) }, (_, i) => (
              <button
                key={i}
                aria-label={"Foto " + (i + 1)}
                aria-pressed={image === i}
                onClick={() => select(i)}
              >
                <Photo x={p} index={i} />
              </button>
            ))}
            <button onClick={() => setZoom(true)}>Detal</button>
            <Measurements x={p} />
            <button onClick={() => go("A01/" + p.id + "/" + variant)}>
              3D otaqda gör
            </button>
          </div>
        </div>
        <div className="stack productcopy">
          <h2>{p.name}</h2>
          <div className="row">
            <button className="under" onClick={() => go("C07/" + p.sid)}>
              {p.shop}
            </button>
            <small>{p.code}</small>
          </div>
          <h3>{price} ₼</h3>
          <span>
            {status} · {updated}
          </span>
          <b>Rəng · {color}</b>
          <div className="row">
            {p.colors.map((c, i) => (
              <button
                className="chip"
                key={c}
                aria-pressed={variant === i}
                onClick={() => choose(i)}
              >
                {c}
              </button>
            ))}
          </div>
          <p>
            {p.size} · {p.material}
          </p>
          <Button
            onClick={() =>
              go(
                (status === stocks[2]
                  ? "E03"
                  : status === stocks[1]
                    ? "E04"
                    : "C08") +
                  "/" +
                  route,
              )
            }
          >
            {status === stocks[2]
              ? "Digər variantlara bax"
              : "Stok və qiyməti soruş"}
            <ArrowRight />
          </Button>
          <div className="row">
            <AddToCart x={option(p, color)} />
            <Button
              variant="outline"
              onClick={() => {
                setRoom({ ...room, ids: [p.id] });
                go("A01/" + p.id + "/" + variant);
              }}
            >
              <Box />
              3D otaqda gör
            </Button>
            <Compare id={p.id} />
          </div>
        </div>
      </div>
      <div className="specs box">
        <div>
          <b>Məhsul haqqında</b>
          <p>{p.desc}</p>
        </div>
        <div>
          <b>
            <Truck />
            Çatdırılma və quraşdırma
          </b>
          <p>{p.delivery}</p>
        </div>
        <div>
          <b>
            <ShieldCheck />
            Zəmanət
          </b>
          <p>{p.warranty}</p>
        </div>
      </div>
      <Title title="Oxşar məhsullar">
        <LinkBtn to={"C07/" + p.sid} outline>
          Mağazaya bax
        </LinkBtn>
      </Title>
      <Cards
        rows={live
          .filter(
            (x) => x.id !== p.id && (x.type === p.type || x.room === p.room),
          )
          .slice(0, 4)}
      />
      <Dialog open={zoom} onOpenChange={setZoom}>
        <DialogContent
          className="panel sm:max-w-2xl"
          aria-describedby={undefined}
        >
          <DialogTitle>
            {p.name} · {color}
          </DialogTitle>
          <div className="zoom">{picture}</div>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function Lists() {
  const { data, screen, live, save, toggle, arg } = useDemo();
  const saved = screen === "C05";
  const actual = saved ? data.saved : data.compare;
  const [examples, setExamples] = useState(saved ? [0, 1, 2] : [0, 7, 10]);
  const [emptyAtStart] = useState(actual.length === 0);
  const preview = arg === "demo" && emptyAtStart && !actual.length;
  const ids = preview ? examples : actual;
  const rows = ids
    .map((id) => live.find((x) => x.id === id))
    .filter((x) => !!x);
  const sum = rows.reduce((s, x) => s + x.price, 0);
  if (!rows.length)
    return (
      <Notice
        title={saved ? "Seçilmişlər boşdur" : "Müqayisə siyahısı boşdur"}
        note={
          saved
            ? "Məhsulu saxlamaq üçün ürəyə toxunun."
            : "Məhsul kartında “Müqayisə et” seçin."
        }
      >
        <All />
      </Notice>
    );
  const fields = {
    shop: "Mağaza",
    price: "Qiymət, ₼",
    size: "Ölçü",
    material: "Material",
    color: "Rəng",
    stock: "Stok",
  };
  return (
    <>
      <Title
        title={saved ? "Seçilmişlər" : "Məhsulları müqayisə et"}
        sub={
          (preview ? "Nümunə · " : "") +
          rows.length +
          " məhsul · Cəmi " +
          sum +
          " ₼"
        }
      >
        <All />
      </Title>
      {saved ? (
        <>
          <Cards rows={rows} />
          <div className="row mt-8">
            <Button
              onClick={() => {
                if (save({ compare: ids.slice(0, 3) })) go("C04");
              }}
            >
              {ids.length > 3 ? "İlk 3 məhsulu müqayisə et" : "Müqayisə et"}
            </Button>
            <Button
              variant="outline"
              onClick={() => (preview ? setExamples([]) : save({ saved: [] }))}
            >
              Siyahını təmizlə
            </Button>
          </div>
        </>
      ) : (
        <div className="tablewrap">
          <table className="compare">
            <thead>
              <tr>
                <th>Model</th>
                {rows.map((x) => (
                  <th key={x.id}>
                    <Photo x={x} />
                    {x.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Object.entries(fields).map(([k, v]) => (
                <tr key={k}>
                  <th>{v}</th>
                  {rows.map((x) => (
                    <td key={x.id}>{x[k as keyof typeof fields]}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <td />
                {rows.map((x) => (
                  <td key={x.id}>
                    <LinkBtn to={"C03/" + x.id}>Məhsula bax</LinkBtn>
                    <button
                      className="block mt-3"
                      onClick={() =>
                        preview
                          ? setExamples(examples.filter((id) => id !== x.id))
                          : toggle("compare", x.id)
                      }
                    >
                      Sil
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
export function Stores() {
  const { data, live, arg, screen } = useDemo();
  const [city, area] = useState(""),
    [type, select] = useState(""),
    [query, search] = useState("");
  const id = Number(arg || 0),
    s = data.stores[id];
  if (screen === "C07" && s)
    return (
      <>
        <div className="shopcover">
          <h2>{s.name}</h2>
          <p>{s.about}</p>
        </div>
        <div className="specs box">
          <div>
            <b>
              <MapPin />
              {s.city} · {s.address}
            </b>
            <p>{s.time}</p>
          </div>
          <div>
            <b>Əlaqə</b>
            <p>{s.phone}</p>
          </div>
          <div>
            <b>Çatdırılma</b>
            <p>{s.delivery}</p>
          </div>
        </div>
        <Title title="Mağazanın məhsulları">
          <LinkBtn to="C06" outline>
            Mağazalar
          </LinkBtn>
        </Title>
        <Cards rows={live.filter((x) => x.sid === id)} />
      </>
    );
  const list = data.stores
    .map((s, i) => ({ ...s, i }))
    .filter(
      (s) =>
        (!type || live.some((x) => x.sid === s.i && x.type === type)) &&
        (!city || city === s.city) &&
        s.name.toLocaleLowerCase("az").includes(query.toLocaleLowerCase("az")),
    );
  return (
    <>
      <Title title="Mağazalar" sub="Bakı və Abşeron">
        <LinkBtn to="L07" outline>
          Mağazanızı əlavə edin
        </LinkBtn>
      </Title>
      <div className="three">
        <label>
          Mağaza adı
          <Input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
        </label>
        <Pick
          label="Ərazi"
          value={city}
          set={area}
          values={data.stores.map((x) => x.city)}
        />
        <Pick
          label="Kateqoriya"
          value={type}
          set={select}
          values={live.map((x) => x.type)}
        />
      </div>
      <div className="three mt-6">
        {list.map((s) => (
          <div className="storecard stack" key={s.i}>
            <div
              className="shopcover"
              style={{ backgroundPosition: ["right", "center", "70%"][s.i] }}
            />
            <h3>{s.name}</h3>
            <p>
              {s.city} · {s.address} · {s.time}
            </p>
            <LinkBtn to={"C07/" + s.i}>Mağazaya bax</LinkBtn>
          </div>
        ))}
      </div>
      {!list.length && (
        <Notice
          title="Mağaza tapılmadı"
          note="Ərazi və ya kateqoriyanı dəyişin."
        >
          <Button
            onClick={() => {
              search("");
              area("");
              select("");
            }}
          >
            Təmizlə
          </Button>
        </Notice>
      )}
    </>
  );
}
export function Requests() {
  const { data, save, live, screen, arg, detail } = useDemo();
  const r =
    data.requests.find((x) => x.no === Number(arg)) ||
    (screen === "C11" ? sample[1] : data.requests[0]);
  const base =
    live.find((p) => p.id === (screen === "C08" ? Number(arg || 0) : r.id)) ||
    live[0];
  const [color, pick] = useState(base.colors[Number(detail) || 0]);
  const x = option(base, screen === "C08" ? color : r.variant);
  function send(e: React.FormEvent<HTMLFormElement>) {
    const fields = form(e);
    const request: Inquiry = {
      no: Math.max(...data.requests.map((x) => x.no)) + 1,
      id: x.id,
      date: date(),
      variant: fields.variant,
      question: fields.question,
      note: fields.note,
    };
    if (save({ requests: [request, ...data.requests] }))
      go("C09/" + request.no);
  }
  if (screen === "C10")
    return (
      <>
        <Title
          title="Sorğularım"
          sub={data.requests.length + " müraciət · Demo"}
        >
          <LinkBtn to="C12" outline>
            Hesabım
          </LinkBtn>
        </Title>
        <div className="records">
          {data.requests.map((q) => {
            const p = live.find((x) => x.id === q.id);
            return (
              p && (
                <div key={q.no}>
                  <b>#{q.no}</b>
                  <Mini x={option(p, q.variant)} />
                  <span>
                    {p.shop} · {q.variant}
                  </span>
                  <small>{q.date}</small>
                  <span className="status">
                    {q.closed
                      ? "Bağlanıb"
                      : q.reply
                        ? "Cavab gəlib"
                        : "Gözləyir"}
                  </span>
                  <LinkBtn
                    outline
                    to={(q.reply || q.closed ? "C11/" : "E05/") + q.no}
                  >
                    {q.reply ? "Cavaba bax" : "İzlə"}
                  </LinkBtn>
                </div>
              )
            );
          })}
        </div>
        <LinkBtn to="C13" outline>
          Dəstək
        </LinkBtn>
      </>
    );
  return (
    <>
      <Title
        title={
          screen === "C08"
            ? "Stok və qiymət sorğusu"
            : screen === "C09"
              ? "Sorğunuz göndərildi"
              : "Mağazanın cavabı"
        }
        sub={x.shop + " · " + x.code + " · Demo"}
      />
      <div className="split request">
        <div className="box stack">
          {screen === "C08" ? (
            <form className="stack" onSubmit={send}>
              <label>
                Seçilmiş variant
                <select
                  name="variant"
                  value={color}
                  onChange={(e) => pick(e.target.value)}
                >
                  {base.colors.map((c) => (
                    <option
                      key={c}
                      disabled={option(base, c).stock === stocks[2]}
                    >
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <Field
                name="question"
                label="Təsdiq etmək istədiyiniz məlumat"
                options={["Stok və qiymət", "Stok", "Qiymət", "Çatdırılma"]}
              />
              <Field name="note" type="area" optional label="Əlavə qeyd" />
              <small>
                Bu, sifariş deyil. Test sorğusu yalnız bu brauzerdə görünəcək.
              </small>
              <div className="row">
                <Button disabled={x.stock === stocks[2]}>Sorğunu göndər</Button>
                <LinkBtn to={"C03/" + x.id} outline>
                  Ləğv et
                </LinkBtn>
              </div>
            </form>
          ) : (
            <>
              <h3>
                #{r.no} · {r.variant}
              </h3>
              <p>
                {r.question} · {r.date}
              </p>
              {r.note && <p>{r.note}</p>}
              {screen === "C09" ? (
                <>
                  <p>
                    Sorğu mağazanın demo panelinə əlavə olundu. Cavabı
                    “Sorğularım” bölməsində görə bilərsiniz.
                  </p>
                  <div className="row">
                    <LinkBtn to="C10">Sorğularıma bax</LinkBtn>
                    <All />
                  </div>
                </>
              ) : (
                <>
                  {r.reply && (
                    <>
                      <b>
                        {r.reply.stock} · {r.reply.price} ₼
                      </b>
                      <p>Çatdırılma · {r.reply.delivery}</p>
                      <p>{r.reply.text}</p>
                      <small>{r.reply.date}</small>
                    </>
                  )}
                  {r.closed ? (
                    <b>Sorğu bağlanıb</b>
                  ) : (
                    <Button
                      onClick={() =>
                        save({
                          requests: data.requests.map((q) =>
                            q.no === r.no ? { ...q, closed: true } : q,
                          ),
                        })
                      }
                    >
                      Sorğunu bağla
                    </Button>
                  )}
                  <LinkBtn to="C10" outline>
                    Sorğularım
                  </LinkBtn>
                </>
              )}
            </>
          )}
        </div>
        <Card x={x} />
      </div>
    </>
  );
}
