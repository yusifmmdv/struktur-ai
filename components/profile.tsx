import { go, useDemo } from "@/lib/demo";
import { Button } from "./ui/button";
import { Brand, Field, LinkBtn, Seller, Title, form } from "./common";
import { toast } from "sonner";
const auth: Record<string, [string, string]> = {
  L01: ["Hesaba giriş", "Daxil ol"],
  L02: ["Hesab yarat", "Davam et"],
  L03: ["E-poçtu təsdiqlə", "Təsdiqlə"],
  L04: ["Şifrəni unutmusunuz?", "Bərpaya keç"],
  L05: ["Yeni şifrə", "Şifrəni yenilə"],
  L06: ["Mağaza girişi", "Panelə daxil ol"],
  L07: ["Mağaza müraciəti", "Müraciəti göndər"],
  L08: ["Müraciətin statusu", "Girişə qayıt"],
};
export function Auth() {
  const { screen: s, arg, save, data } = useDemo();
  const [title, cta] = auth[s];
  const seller = ["L06", "L07", "L08"].includes(s) || arg === "shop";
  const login = seller ? "L06" : "L01";
  const a = data.account;
  function submit(e: React.FormEvent<HTMLFormElement>) {
    const f = form(e);
    if (s === "L06") {
      const sid = data.stores.findIndex((x) => x.email === f.email);
      if (sid < 0) return toast.error("Demo mağazalardan birini seçin.");
      if (save({ sid })) go("S01");
      return;
    }
    if (s === "L07") {
      if (save({ application: f.name })) go("L08");
      return;
    }
    if (s === "L04") return go(seller ? "L05/shop" : "L05");
    if (s === "L05" && f.password !== f.repeat)
      return toast.error("Şifrələr eyni deyil.");
    if (s === "L05" || s === "L08") {
      if (s === "L05") toast.success("Şifrə yeniləmə sınağı tamamlandı.");
      return go(login);
    }
    if (s === "L03" && f.code !== "123456")
      return toast.error("Demo kodu 123456-dır.");
    if (
      save({
        account: {
          ...a,
          email: f.email || a.email || "demo@example.com",
          name: f.name || a.name || "Demo alıcı",
          active: s !== "L02",
        },
      })
    )
      go(s === "L02" ? "L03" : "C12");
  }
  return (
    <div className="auth">
      <div className="intro">
        <Brand />
        <div>
          <small>{seller ? "MAĞAZA PANELİ" : "ALICI HESABI"}</small>
          <h1>
            {seller ? "Məhsullar və sorğular" : "Seçimlərini bir yerdə saxla"}
          </h1>
          <p>
            {seller
              ? "Qiymət və stoku yenilə, alıcıların suallarını cavablandır."
              : "Bəyəndiyin mebellərə qayıt və mağazaların cavablarını izlə."}
          </p>
        </div>
        <button onClick={() => go()}>← Ana səhifə</button>
      </div>
      <div className="authbody">
        <form className="stack" onSubmit={submit}>
          <h2>{title}</h2>
          <small>
            Demo rejimi · Yalnız nümunə məlumatlardan istifadə edin. Şifrə
            saxlanılmır, e-poçt göndərilmir.
          </small>
          {s === "L02" && <Field name="name" label="Ad və soyad" />}
          {s === "L07" && (
            <>
              <Field label="Mağaza adı" name="name" />
              <Field label="Ünvan" />
              <Field label="Əlaqə nömrəsi" type="tel" />
              <Field label="Məhsul sayı" type="number" />
            </>
          )}
          {["L01", "L02", "L04", "L06", "L07"].includes(s) && (
            <Field
              label={seller ? "İş e-poçtu" : "E-poçt"}
              name="email"
              type="email"
              value={s === "L06" ? data.stores[data.sid].email : a.email}
            />
          )}
          {["L01", "L02", "L05", "L06"].includes(s) && (
            <Field
              label={s === "L05" ? "Yeni şifrə" : "Şifrə (ən azı 6 simvol)"}
              name="password"
              type="password"
              value={s === "L06" || s === "L01" ? "demo123" : ""}
            />
          )}
          {s === "L05" && (
            <Field label="Şifrəni təkrarla" name="repeat" type="password" />
          )}
          {s === "L03" && (
            <Field label="6 rəqəmli kod · Demo 123456" name="code" />
          )}
          {s === "L08" && (
            <>
              <b>{data.application || "Mağaza"} · №1046</b>
              <p>Test müraciəti yoxlamadadır.</p>
            </>
          )}
          <Button>{cta}</Button>
          <div className="row">
            {s === "L01" || s === "L06" ? (
              <>
                <button
                  type="button"
                  onClick={() => go(seller ? "L07" : "L02")}
                >
                  {seller ? "Mağazanı qeydiyyatdan keçir" : "Hesab yarat"}
                </button>
                <button
                  type="button"
                  onClick={() => go(seller ? "L04/shop" : "L04")}
                >
                  Şifrəni unutdum
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => go(s === "L03" ? "L02" : login)}
              >
                {s === "L03" ? "E-poçtu dəyiş" : "Girişə qayıt"}
              </button>
            )}
          </div>
          {s === "L06" && (
            <>
              <b>Demo mağaza seçin</b>
              {data.stores.map((x, sid) => (
                <Button
                  type="button"
                  key={sid}
                  variant="outline"
                  onClick={() => {
                    if (save({ sid })) go("S01");
                  }}
                >
                  {x.name}
                </Button>
              ))}
              {data.application && (
                <LinkBtn to="L08" outline>
                  Müraciətin statusu
                </LinkBtn>
              )}
            </>
          )}
        </form>
      </div>
    </div>
  );
}
export function Profile() {
  const { data, save, arg } = useDemo();
  const a = data.account;
  const menu = [
    ["C10", "Sorğularım"],
    ["C05", "Seçilmişlər"],
    ["C12", "Şəxsi məlumatlar"],
    ["C12/notify", "Bildirişlər"],
    ["A01", "Otaq fotosu"],
    ["C13", "Dəstək"],
  ];
  return (
    <>
      <Title
        title="Hesabım"
        sub={a.active ? a.email : "Qonaq · Bu brauzerdə saxlanılır"}
      >
        {!a.active && <LinkBtn to="L01">Hesaba giriş</LinkBtn>}
      </Title>
      <div className="account">
        <div className="stack">
          {menu.map(([path, label]) => (
            <LinkBtn
              key={path}
              to={path}
              outline={path !== (arg ? "C12/notify" : "C12")}
            >
              {label}
            </LinkBtn>
          ))}
          <Seller />
          {a.active && (
            <button
              onClick={() => {
                save({ account: { ...a, active: false } });
                go();
              }}
            >
              Çıxış
            </button>
          )}
        </div>
        <form
          className="box stack"
          onSubmit={(e) => {
            const f = form(e);
            if (
              save({
                account: arg ? { ...a, notify: !!f.notify } : { ...a, ...f },
              })
            )
              toast.success("Yadda saxlanıldı");
          }}
        >
          {arg ? (
            <>
              <h3>Bildirişlər</h3>
              <label className="row">
                <input
                  type="checkbox"
                  name="notify"
                  defaultChecked={a.notify}
                />
                Mağaza cavablarını bildir
              </label>
              <LinkBtn to="C10" outline>
                Sorğularıma bax
              </LinkBtn>
            </>
          ) : (
            <>
              <h3>Şəxsi məlumatlar</h3>
              <Field name="name" label="Ad və soyad" value={a.name} />
              <Field name="email" label="E-poçt" value={a.email} type="email" />
            </>
          )}
          <Button>Yadda saxla</Button>
        </form>
      </div>
    </>
  );
}
const faq = [
  [
    "Stoku kim təsdiqləyir?",
    "Sorğunu seçdiyiniz məhsulun mağazası cavablandırır.",
  ],
  [
    "Sorğu sifariş sayılırmı?",
    "Xeyr. Qiyməti və mövcudluğu dəqiqləşdirirsiniz.",
  ],
  ["Ölçü nəyi göstərir?", "En, dərinlik və hündürlük santimetrlə göstərilir."],
  [
    "Otaq görünüşü dəqiqdirmi?",
    "Önbaxış nümunədir. Alışdan əvvəl ölçüləri mağaza ilə yoxlayın.",
  ],
];
export function Support({ seller = false }: { seller?: boolean }) {
  const { data, save, screen } = useDemo();
  if (screen === "C14")
    return (
      <>
        <Title
          title="Məxfilik və istifadə şərtləri"
          sub="Prototip üçün məlumat"
        />
        <div className="box stack">
          <h3>İstifadə şərtləri</h3>
          <p>
            Qiymətlər, mağazalar və sorğular nümunədir. Sifariş və ödəniş qəbul
            edilmir.
          </p>
          <h3>Məxfilik siyasəti</h3>
          <p>
            Bu brauzerin istifadəçiləri eyni demo məlumatlarını görür. Şəxsi
            məlumat daxil etməyin.
          </p>
          <h3>Foto istifadəsi və razılıq</h3>
          <p>
            Yalnız istifadə icazəniz olan fotoları seçin. Otaq fotosu səhifə
            yenilənənə qədər yaddaşda, məhsul fotoları isə brauzerdə qalır.
          </p>
          <h3>Kukilər və yaddaş</h3>
          <p>
            Siyahıları və test sorğularını silmək üçün bu saytın brauzer
            məlumatlarını təmizləyin.
          </p>
          <LinkBtn to="C01">Bağla</LinkBtn>
        </div>
      </>
    );
  return (
    <>
      {!seller && (
        <Title
          title="Haqqımızda və dəstək"
          sub="STRUKTUR yerli mağazaların mebellərini ölçü və qiymət üzrə müqayisə etməyə kömək edir."
        />
      )}
      <div className="pair">
        <div className="box stack">
          <h3>Tez-tez verilən suallar</h3>
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
          <LinkBtn to="C14" outline>
            Məxfilik və şərtlər
          </LinkBtn>
        </div>
        <form
          className="box stack"
          onSubmit={(e) => {
            const f = form(e);
            if (
              save({
                tickets: [
                  ...data.tickets,
                  [
                    seller ? data.sid : "Alıcı",
                    f.topic,
                    f.code || "",
                    f.message,
                  ].join(" · "),
                ],
              })
            ) {
              toast.success("Test müraciəti bu brauzerdə saxlanıldı.");
              e.currentTarget.reset();
            }
          }}
        >
          <h3>Bizə yazın</h3>
          <Field name="topic" label="Mövzu" />
          {seller && <Field label="Məhsul kodu" name="code" optional />}
          <Field name="message" label="Müraciət" type="area" />
          <Button>Test müraciəti yarat</Button>
        </form>
      </div>
    </>
  );
}
