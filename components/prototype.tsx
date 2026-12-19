import { useDemo } from "@/lib/demo";
import { groups, mobile, titles } from "@/lib/screens";
import {
  All,
  Brand,
  Card,
  Field,
  LinkBtn,
  Notice,
  Seller,
  Title,
} from "./common";
import { LoaderCircle, ArrowRight } from "lucide-react";
const states: Record<string, [string, string, string, string]> = {
  E01: [
    "Nəticə tapılmadı",
    "Masa · 180 sm · 300 ₼-dək. Ölçü və qiymət həddini dəyişin.",
    "Filtrləri dəyiş",
    "C02",
  ],
  E02: [
    "Seçilmişlər boşdur",
    "Məhsulu saxlamaq üçün ürək işarəsinə toxunun.",
    "Mebellərə bax",
    "C02",
  ],
  E03: [
    "Stokda yoxdur",
    "Bu variant bitib. Digər rəngləri yoxlayın.",
    "Digər variantlar",
    "C03",
  ],
  E04: [
    "Stok təsdiqlənməyib",
    "Mağazadan bu variantın mövcudluğunu dəqiqləşdirin.",
    "Stoku soruş",
    "C08",
  ],
  E05: [
    "Cavab gözlənilir",
    "Cavab gələnə qədər qiymət və mövcudluq təsdiqlənməyib.",
    "Sorğularım",
    "C10",
  ],
  E06: [
    "Natamam məlumat",
    "Qiymət, şəkil və ölçüləri tamamlayın.",
    "Formaya qayıt",
    "S03",
  ],
  E07: [
    "Məhsul yoxlamadadır",
    "Məhsul sınaq siyahısında saxlanıldı. Vitrində göstərilmir.",
    "Məhsullar",
    "S02",
  ],
  E08: ["Yüklənir", "Məhsullar hazırlanır.", "Məhsullara keç", "C02"],
  E09: [
    "Bağlantı kəsildi",
    "İnternet bağlantınızı yoxlayıb yenidən cəhd edin.",
    "Yenidən cəhd et",
    "C02",
  ],
  E10: [
    "403 · Giriş məhduddur",
    "Yalnız öz mağazanızın məlumatlarına baxa bilərsiniz.",
    "Girişə qayıt",
    "L06",
  ],
  E11: [
    "404 · Səhifə tapılmadı",
    "Bu səhifə mövcud deyil.",
    "Ana səhifəyə qayıt",
    "C01",
  ],
  E12: [
    "500 · Sistem xətası",
    "Bu dəfə səhifə açıla bilmədi.",
    "Yenidən cəhd et",
    "C01",
  ],
};
export function StatePage() {
  const { screen, arg, detail, all, data } = useDemo();
  const [title, note, label, to] = Object.hasOwn(states, screen)
    ? states[screen]
    : states.E11;
  const pending = data.requests.find((x) => x.no === Number(arg || 1024));
  const info =
    screen === "E05" && pending
      ? "#" +
        pending.no +
        " · " +
        all[pending.id].name +
        " · " +
        pending.variant +
        " · " +
        pending.note +
        " · "
      : ["E03", "E04", "E07"].includes(screen)
        ? (all[Number(arg || 0)]?.name || "") + " · "
        : "";
  const path =
    screen === "E04"
      ? to + "/" + (arg || 0) + "/" + (detail || 2)
      : screen === "E03"
        ? to + "/" + (arg || 0)
        : to;
  return (
    <Notice title={title} note={info + note}>
      {screen === "E08" && <LoaderCircle className="animate-spin" />}
      <LinkBtn to={path}>{label}</LinkBtn>
      {["E03", "E04", "E05"].includes(screen) && <All />}
    </Notice>
  );
}
export function Prototype() {
  const { screen, live } = useDemo();
  if (screen.startsWith("M") && mobile[+screen.slice(1)])
    return (
      <div className="preview">
        <Title title={screen + " · " + titles[screen]}>
          <LinkBtn to="P01" outline>
            Xəritəyə qayıt
          </LinkBtn>
        </Title>
        {
          <iframe
            title={titles[screen]}
            src={"/#" + mobile[+screen.slice(1)]}
          />
        }
      </div>
    );
  if (screen === "P00")
    return (
      <div className="cover">
        <Brand />
        <h1>
          Mebel seçimi
          <br />
          və mağaza paneli
        </h1>
        <p>İki istifadəçi axını · Nümunə məlumatlar</p>
        <div className="row">
          <LinkBtn to="C01">Alıcı saytı</LinkBtn>
          <Seller />
          <LinkBtn outline to="M01">
            Mobil görünüş
          </LinkBtn>
          <LinkBtn outline to="P01">
            Ekran xəritəsi
          </LinkBtn>
        </div>
      </div>
    );
  if (screen === "K01")
    return (
      <>
        <Title title="Əsas komponentlər">
          <LinkBtn to="P01">Xəritəyə qayıt</LinkBtn>
        </Title>
        <div className="three">
          <div className="box stack">
            <Brand />
            <All />
            <Seller />
            <Field label="Məhsul kodu" value="MS-001" />
          </div>
          <Card x={live[0]} />
          <div className="box stack">
            <h3>Mağaza paneli</h3>
            {["S01", "S02", "S05", "S06", "M16"].map((x) => (
              <LinkBtn key={x} outline to={x}>
                {titles[x]}
              </LinkBtn>
            ))}
          </div>
        </div>
      </>
    );
  return (
    <>
      <Title
        title="Ekran və keçid xəritəsi"
        sub="70 ekran · Alıcı saytı, mağaza paneli və mobil görünüşlər"
      >
        <LinkBtn to="P00" outline>
          Başlanğıc
        </LinkBtn>
      </Title>
      <div className="maplist">
        {groups.map(([name, ...rows], i) => (
          <div key={name}>
            <h3>
              {String(i).padStart(2, "0")}　{name}
            </h3>
            <div>
              {rows.map((row) => (
                <a
                  target={row.startsWith("M") ? "_top" : "_self"}
                  key={row}
                  href={
                    "#" +
                    row.slice(0, 3) +
                    (["C04", "C05"].includes(row.slice(0, 3)) ? "/demo" : "")
                  }
                >
                  <small>{row.slice(0, 3)}</small>
                  {row.slice(4)}
                  <ArrowRight />
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
