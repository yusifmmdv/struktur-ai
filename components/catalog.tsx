import { useRef, useState } from "react";
import { Search, ArrowRight, SlidersHorizontal, X } from "lucide-react";
import { RoomHero, RoomTutorial, StoreShowcase } from "./home-details";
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
  const { screen, arg, live: items } = useDemo();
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
  const filterTrigger = useRef<HTMLButtonElement>(null);
  const activeFilters = keys.filter((key) => Boolean(f[key]));
  function updateFilter(key: (typeof keys)[number], value: string) {
    filter((current) => ({ ...current, [key]: value }));
    more(6);
  }
  function clear() {
    filter({});
    search("");
    more(6);
  }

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
              onChange={(e) => updateFilter(k, e.target.value)}
            />
          ) : (
            <select
              value={f[k] || ""}
              onChange={(e) => updateFilter(k, e.target.value)}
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
      <Button variant="outline" onClick={clear}>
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
        onChange={(e) => {
          search(e.target.value);
          more(6);
        }}
        placeholder="Mebel və ya mağaza axtarın"
      />
      <Button>Axtar</Button>
    </form>
  );
  return !page ? (
    <>
      <RoomHero items={items} />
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
          <h2>Kataloqdan seçim</h2>
          <button onClick={() => catalog()}>
            Hamısına bax <ArrowRight />
          </button>
        </div>
        <Cards rows={items.slice(0, 4)} />
      </section>
      <RoomTutorial />
      <StoreShowcase />
    </>
  ) : (
    <>
      <div className="catalogIntro">
        <a className="catalogHome" href="#C01">
          Ana səhifə
        </a>
        <h1>{f.type === "Masa" ? "Masalar" : f.type || "Bütün mebellər"}</h1>
      </div>
      {bar}
      <div className="resultBar">
        <span role="status">{unique.length} nəticə</span>
        <div>
          <Button
            ref={filterTrigger}
            className="mobile filterTrigger"
            variant="outline"
            onClick={() => open(true)}
          >
            <SlidersHorizontal />
            Filtrlər
            {activeFilters.length ? " (" + activeFilters.length + ")" : ""}
          </Button>
          <select
            aria-label="Sıralama"
            value={sort}
            onChange={(e) => {
              order(e.target.value);
              more(6);
            }}
          >
            <option value="">Standart sıra</option>
            <option value="1">Ucuzdan bahaya</option>
            <option value="-1">Bahadan ucuza</option>
          </select>
        </div>
      </div>
      {(activeFilters.length > 0 || query.trim()) && (
        <div className="activeFilters" aria-label="Aktiv filtrlər">
          {activeFilters.map((key) => (
            <button
              key={key}
              onClick={() => updateFilter(key, "")}
              aria-label={filters[key] + " filtrini sil"}
            >
              {filters[key]} · {f[key]} <X />
            </button>
          ))}
          {query.trim() && (
            <button
              onClick={() => {
                search("");
                more(6);
              }}
              aria-label="Axtarışı sil"
            >
              {query} <X />
            </button>
          )}
          <button className="clearFilters" onClick={clear}>
            Hamısını təmizlə
          </button>
        </div>
      )}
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
            <Button onClick={clear}>Hamısını təmizlə</Button>
          </Notice>
        )}
      </div>
      <Dialog open={modal} onOpenChange={open}>
        <DialogContent
          aria-describedby={undefined}
          className="panel filterPanel"
          onCloseAutoFocus={(event) => {
            if (filterTrigger.current?.getClientRects().length) {
              event.preventDefault();
              filterTrigger.current.focus();
            }
          }}
        >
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
