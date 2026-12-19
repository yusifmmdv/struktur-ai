import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { go, useDemo, type Product } from "@/lib/demo";
import { Box, Check, Plus, Heart, ArrowRight, Store } from "lucide-react";
export function Brand() {
  return (
    <button className="brand" onClick={() => go()}>
      STRUKTUR
    </button>
  );
}
export function LinkBtn({
  to,
  children,
  outline = false,
}: {
  to: string;
  children: ReactNode;
  outline?: boolean;
}) {
  return (
    <Button
      type="button"
      variant={outline ? "outline" : "default"}
      onClick={() => go(to)}
    >
      {children}
    </Button>
  );
}
export function Seller() {
  return (
    <Button className="seller" variant="outline" onClick={() => go("L06")}>
      <Store />
      Mağaza girişi
    </Button>
  );
}
export function Title({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: string;
  children?: ReactNode;
}) {
  return (
    <div className="titlebar">
      <div>
        <h2>{title}</h2>
        {sub && <p>{sub}</p>}
      </div>
      {children}
    </div>
  );
}
export function Field({
  label,
  name = label,
  value = "",
  options,
  type = "text",
  optional = false,
  min = 1,
}: {
  label: string;
  name?: string;
  value?: string | number;
  options?: string[];
  type?: string;
  optional?: boolean;
  min?: number;
}) {
  const attrs = { name, defaultValue: value, required: !optional };
  return (
    <label>
      {label}
      {options ? (
        <select {...attrs}>
          {options.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      ) : type === "area" ? (
        <textarea {...attrs} rows={4} />
      ) : (
        <Input
          {...attrs}
          type={type}
          min={type === "number" ? min : undefined}
          step={type === "number" ? "any" : undefined}
          minLength={type === "password" ? 6 : undefined}
          autoComplete={type === "password" ? "new-password" : "off"}
        />
      )}
    </label>
  );
}
export function Pick({
  label,
  value,
  set,
  values,
}: {
  label: string;
  value: string;
  set: (v: string) => void;
  values: string[];
}) {
  return (
    <label>
      {label}
      <select value={value} onChange={(e) => set(e.target.value)}>
        <option value="">Hamısı</option>
        {Array.from(new Set(values)).map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
export function form(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  return Object.fromEntries(new FormData(e.currentTarget)) as Record<
    string,
    string
  >;
}
export function Notice({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children?: ReactNode;
}) {
  return (
    <div className="box notice">
      <h2>{title}</h2>
      <p>{note}</p>
      <div className="row">{children}</div>
    </div>
  );
}
export function Photo({ x, index = 0 }: { x: Product; index?: number }) {
  const pic = x.pic,
    i = pic < 4 ? pic : pic - 4;
  if (x.photos.length)
    return (
      <span
        className="photo uploaded"
        style={{ backgroundImage: "url(" + x.photos[index] + ")" }}
      />
    );
  return (
    <span
      aria-hidden
      className={pic < 4 ? "photo square" : "photo"}
      style={{
        backgroundImage: pic < 4 ? "url(/types.png)" : "url(/products.png)",
        backgroundSize: pic < 4 ? "302% 202%" : "302% 302%",
        backgroundPosition:
          [0.25, 50, 99.75][i % 3] +
          "% " +
          (pic < 4 ? [0.5, 99.5] : [0.25, 50, 99.75])[Math.floor(i / 3)] +
          "%",
      }}
    />
  );
}
export function Compare({ id }: { id: number }) {
  const { data, toggle } = useDemo();
  const active = data.compare.includes(id);
  return (
    <button
      className="flex items-center gap-1"
      aria-pressed={active}
      onClick={() => toggle("compare", id)}
    >
      {active ? (
        <>
          <Check />
          Əlavə edildi
        </>
      ) : (
        <>
          <Plus />
          Müqayisə et
        </>
      )}
    </button>
  );
}
export function Save({ x }: { x: Product }) {
  const { data, toggle } = useDemo();
  const active = data.saved.includes(x.id);
  return (
    <button
      className="heart"
      aria-label={x.name + " · Saxla"}
      aria-pressed={active}
      onClick={() => toggle("saved", x.id)}
    >
      <Heart fill={active ? "currentColor" : "none"} />
    </button>
  );
}
export function Card({ x }: { x: Product }) {
  return (
    <article>
      <button
        className="product"
        onClick={() => go("C03/" + x.id + "/" + x.colors.indexOf(x.color))}
      >
        <Photo x={x} />
        <span className="info">
          <b>
            {x.name}
            <strong>{x.price} ₼</strong>
          </b>
          <small>
            {x.shop} · {x.size}
          </small>
          <small>
            {x.color} · {x.stock}
          </small>
        </span>
      </button>
      <button
        className="tryRoom"
        aria-label={x.name + " 3D otaqda gör"}
        onClick={() => go("A01/" + x.id + "/" + x.colors.indexOf(x.color))}
      >
        <Box />
        3D
      </button>
      <Save x={x} />
      <Compare id={x.id} />
    </article>
  );
}
export function Cards({ rows }: { rows: Product[] }) {
  return (
    <div className="cards">
      {rows.map((x) => (
        <Card x={x} key={x.id} />
      ))}
    </div>
  );
}
export function All() {
  return (
    <LinkBtn to="C02">
      Bütün mebellər <ArrowRight />
    </LinkBtn>
  );
}
export function Mini({ x, to }: { x: Product; to?: string }) {
  return (
    <button
      type="button"
      className="mini"
      onClick={() => go(to || "C03/" + x.id)}
    >
      <Photo x={x} />
      <span>
        <b>{x.name}</b>
        <small>
          {x.size} · {x.price} ₼
        </small>
      </span>
    </button>
  );
}
