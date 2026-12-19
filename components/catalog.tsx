import { useState } from "react";
import {
  Search,
  ArrowRight,
  ScanLine,
  Ruler,
  ArrowUpRight,
  Store,
  SlidersHorizontal,
} from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { categories, filters, keys, type Filter } from "@/lib/catalog";
import { options, go, useDemo } from "@/lib/demo";
import { Cards, All, Seller, LinkBtn, Notice } from "./common";
export function catalog(f: Filter = {}, q = "") {
  go("C02/" + encodeURIComponent(new URLSearchParams({ ...f, q }).toString()));
}
export function Catalog() {
  const { screen, arg, live: items, data } = useDemo();
  const params = new URLSearchParams(
    new URLSearchParams("v=" + (arg || "")).get("v") || "",
  );
  const page = screen !== "C01";
  const [query, search] = useState(params.get("q") || "");
  const [f, filter] = useState<Filter>(
    screen === "C16"
      ? { type: "Masa" }
      : Object.fromEntries(
          keys.filter((k) => params.has(k)).map((k) => [k, params.get(k)]),
        ),
  );
  const [sort, order] = useState("");
  const [count, more] = useState(6);
  const [modal, open] = useState(screen === "filters");

  const variants = items.flatMap(options);
  const result = variants.filter(
    (row) =>
      [row.name, row.shop, row.color, row.type]
        .join(" ")
        .toLocaleLowerCase("az")
        .includes(query.trim().toLocaleLowerCase("az")) &&
      keys.every(
        (k) =>
          !f[k] ||
          (typeof row[k] === "number"
            ? row[k] <= Number(f[k])
            : row[k] === f[k]),
      ),
  );
  const seen = new Set<number>();
  const unique = result.filter((x) => !seen.has(x.id) && seen.add(x.id));
  if (sort) unique.sort((a, b) => (a.price - b.price) * Number(sort));
  const fieldset = (
    <div className="filters">
      {keys.map((k) => (
        <label key={k}>
          {filters[k]}
          {["price", "w", "d", "h"].includes(k) ? (
            <Input
              type="number"
              min={0}
              placeholder="Maksimum"
              value={f[k] || ""}
              onChange={(e) => filter({ ...f, [k]: e.target.value })}
            />
          ) : (
            <select
              value={f[k] || ""}
              onChange={(e) => filter({ ...f, [k]: e.target.value })}
            >
              <option value="">Hamısı</option>
              {Array.from(
                new Set([
                  ...variants.map((x) => x[k]),
                  ...(f[k] ? [f[k]] : []),
                ]),
              ).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          )}
        </label>
      ))}
      <Button
        variant="outline"
        onClick={() => {
          filter({});
          search("");
        }}
      >
        Filtrləri təmizlə
      </Button>
    </div>
  );
  const bar = (
    <form
      className="searchbar"
      onSubmit={(e) => {
        e.preventDefault();
        catalog(page ? f : {}, query);
      }}
    >
      <Search />
      <input
        id="search"
        aria-label="Axtarış"
        type="search"
        value={query}
        onChange={(e) => search(e.target.value)}
        placeholder="Mebel və ya mağaza axtarın"
      />
      <Button>Axtar</Button>
    </form>
  );
  return !page ? (
    <>
      <h1 className="mobile">Evinə uyğun mebel tap</h1>
      <section className="hero">
        <div className="copy">
          <h1>
            Mebeli seçin.
            <br />
            Otağınızda görün.
          </h1>
          <p>
            Yerli mağazalardan mebelləri müqayisə edin, öz otağınızda 3D
            sınayın.
          </p>
          <div className="heroLinks">
            <Button onClick={() => go("A01/scan")}>
              <ScanLine />
              Otağı skan et
            </Button>
            <button onClick={() => catalog()}>
              Kataloqa bax <ArrowRight />
            </button>
          </div>
        </div>
        <button className="quickStudio" onClick={() => go("A01/scan")}>
          <ScanLine />
          Otağı skan et
        </button>
        {items
          .filter((x) => [6, 7].includes(x.id))
          .map((x) => (
            <button
              key={x.id}
              className={"pin pin" + x.id}
              aria-label={x.name}
              onClick={() => go("C03/" + x.id)}
            >
              <span>
                {x.name}　<b>{x.price} ₼</b>
              </span>
            </button>
          ))}
      </section>
      {bar}
      <section>
        <h2>Kateqoriyalar</h2>
        <div className="categories">
          {categories.map((type, i) => (
            <button key={type} onClick={() => catalog({ type })}>
              {type}
              <span
                style={{
                  backgroundPosition:
                    (i % 3) * 50 + "% " + Math.floor(i / 3) * 100 + "%",
                }}
              />
            </button>
          ))}
        </div>
      </section>
      <div className="mobile shortcuts">
        <All />
        <Seller />
      </div>
      <section>
        <div className="heading">
          <h2>Seçilmiş mebellər</h2>
          <button onClick={() => catalog()}>
            Hamısına bax <ArrowRight />
          </button>
        </div>
        <Cards rows={items.slice(0, 4)} />
      </section>
      <section className="roomInvite">
        <div>
          <h2>Otağınızı yenidən dizayn edin</h2>
          <p>
            Foto və ölçüləri əlavə edin, istədiyiniz üslubu yazın və təklif
            olunan otaqda gəzin.
          </p>
          <LinkBtn to="A01/scan">
            <Ruler /> Öz otağımı qur
          </LinkBtn>
        </div>
        <svg
          viewBox="0 0 400 214"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
        >
          <path d="M66 28H334V191H66Z" strokeWidth="4" />
          <path d="M96 28H170M210 28H306" stroke="#edece5" strokeWidth="6" />
          <path
            d="M66 19V9M334 19V9M66 14H334M54 28H44M54 191H44M49 28V191"
            strokeWidth=".6"
          />
          <g
            fill="currentColor"
            stroke="none"
            fontSize="10"
            textAnchor="middle"
          >
            <text x="200" y="10">
              520 sm
            </text>
            <text transform="translate(43 110) rotate(-90)">410 sm</text>
          </g>
          <rect x="114" y="40" width="122" height="48" rx="7" />
          <path d="M123 87V49H227V87M175 49V87" />
          <rect x="142" y="110" width="65" height="32" rx="14" />
          <g transform="translate(260 120) rotate(-60)">
            <rect x="-22" y="-21" width="44" height="42" rx="9" />
            <rect x="-16" y="-19" width="32" height="30" rx="6" />
          </g>
          <circle cx="98" cy="142" r="15" />
          <path d="M316 64H332V162H316ZM258 30H308V48H258Z" />
        </svg>
      </section>
      <section>
        <h2>Mağazalar</h2>
        <div className="stores">
          {data.stores.map((s, i) => (
            <button key={i} onClick={() => go("C07/" + i)}>
              <Store />
              {s.name}
              <ArrowUpRight />
            </button>
          ))}
        </div>
      </section>
      <section>
        <h2>Necə işləyir?</h2>
        <div className="steps">
          <span>01　Axtar</span>
          <span>02　Müqayisə et</span>
          <span>03　Otaqda bax</span>
          <span>04　Qiymət və stoku soruş</span>
        </div>
      </section>
    </>
  ) : (
    <>
      <div className="heading">
        <h2>{f.type === "Masa" ? "Masalar" : f.type || "Bütün mebellər"}</h2>
        <select
          aria-label="Sıralama"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          <option value="">Qiymət üzrə sırala</option>
          <option value="1">Ucuzdan bahaya</option>
          <option value="-1">Bahadan ucuza</option>
        </select>
      </div>
      {bar}
      <div className="heading">
        <button onClick={() => go()}>
          Ana səhifə　/　{unique.length} nəticə
        </button>
        <Button className="mobile" onClick={() => open(true)}>
          <SlidersHorizontal />
          Filtrlər
        </Button>
      </div>
      <div className="catalog">
        <aside>
          <h3>Filtrlər</h3>
          {fieldset}
        </aside>
        {unique.length ? (
          <div>
            <Cards rows={unique.slice(0, count)} />
            {count < unique.length && (
              <Button
                className="mt-6"
                variant="outline"
                onClick={() => more(count + 6)}
              >
                Daha çox göstər
              </Button>
            )}
          </div>
        ) : (
          <Notice
            title="Nəticə tapılmadı"
            note="Ölçü və qiymət hədlərini dəyişin."
          >
            <Button
              onClick={() => {
                filter({});
                search("");
              }}
            >
              Hamısını təmizlə
            </Button>
          </Notice>
        )}
      </div>
      <Dialog open={modal} onOpenChange={open}>
        <DialogContent aria-describedby={undefined} className="panel">
          <DialogTitle>Filtrlər</DialogTitle>
          {fieldset}
          <Button onClick={() => open(false)}>
            {unique.length} nəticəyə bax
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
export function Categories() {
  const { live } = useDemo();
  const rooms = [
    "Qonaq otağı",
    "Yataq otağı",
    "Yemək otağı",
    "İş otağı",
    "Digər",
  ];
  const types = [
    ["Divan", "Kreslo", "Masa", "TV stendi"],
    ["Yataq", "Dolab", "Komod", "Tumba"],
    ["Masa", "Stul", "Bufet", "Servant"],
    ["İş masası", "Ofis kreslosu", "Kitab rəfi", "Rəf"],
    ["Güzgü", "Puf", "Dəhliz mebeli"],
  ];
  return (
    <>
      <div className="titlebar">
        <h2>Mebellər</h2>
        <All />
      </div>
      <div className="roomgrid">
        {rooms.map((room, i) => (
          <div className="box stack" key={room}>
            <h3>{room}</h3>
            {Array.from(
              new Set([
                ...types[i],
                ...live.filter((x) => x.room === room).map((x) => x.type),
              ]),
            ).map((type) => (
              <button
                key={type}
                onClick={() => catalog({ type, room: i === 4 ? "" : room })}
              >
                {type}
              </button>
            ))}
          </div>
        ))}
      </div>
      <LinkBtn to="C06" outline>
        Mağazalar
      </LinkBtn>
    </>
  );
}
