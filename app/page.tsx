"use client";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import {
  ChevronDown,
  Heart,
  Search,
  UserRound,
  House,
  Sofa,
  Box,
  MessagesSquare,
  Scale,
} from "lucide-react";
import { Context, go, useDemo, useModel } from "@/lib/demo";
import { Brand, Seller, LinkBtn } from "@/components/common";
import { Categories, Catalog } from "@/components/catalog";
import { Lists, ProductView, Stores, Requests } from "@/components/buyer";
import { Room } from "@/components/room";
import { Merchant } from "@/components/merchant";
import { Auth, Profile, Support } from "@/components/profile";
import { StatePage, Prototype } from "@/components/prototype";
import { titles } from "@/lib/screens";
import "./screens.css";
import "./site.css";
const Scan = dynamic(() => import("@/components/studio/scan"), {
  ssr: false,
  loading: () => <div className="studioWait">Otaq skanı açılır…</div>,
});
const Studio = dynamic(() => import("@/components/studio/editor"), {
  ssr: false,
  loading: () => <div className="studioWait">Studiya açılır…</div>,
});
function Buyer() {
  const { screen: s, data } = useDemo();
  const catalog = ["C01", "C02", "C16", "filters"].includes(s);
  const pages: Record<string, React.ReactNode> = {
    C03: <ProductView />,
    C04: <Lists />,
    C05: <Lists />,
    C06: <Stores />,
    C07: <Stores />,
    C08: <Requests />,
    C09: <Requests />,
    C10: <Requests />,
    C11: <Requests />,
    C12: <Profile />,
    C13: <Support />,
    C14: <Support />,
    C15: <Categories />,
  };
  function focus() {
    if (!catalog) go("C02/search");
    else document.getElementById("search")?.focus();
  }
  return (
    <>
      <header>
        <div className="wrap">
          <Brand />
          <nav>
            <button onClick={() => go("C15")}>
              Mebellər <ChevronDown />
            </button>
            <button onClick={() => go("C06")}>Mağazalar</button>
            <button onClick={() => go("A03")}>
              <Box />
              3D studiya
            </button>
          </nav>
          <div className="actions">
            <button onClick={focus}>
              <Search />
              Axtarış
            </button>
            <button onClick={() => go("C05")}>
              <Heart />
              Seçilmişlər {data.saved.length || ""}
            </button>
            <button onClick={() => go("C12")}>
              <UserRound />
              Profil
            </button>
            <Seller />
          </div>
          <button className="mobile" onClick={() => go("C12")}>
            <UserRound />
            Hesabım
          </button>
        </div>
      </header>
      <main className="wrap">
        {catalog ? (
          <Catalog />
        ) : (
          pages[s] ||
          (/^A0[123]$/.test(s) ? (
            <Room />
          ) : ["P00", "P01", "K01"].includes(s) ? (
            <Prototype />
          ) : (
            <StatePage />
          ))
        )}
        <footer>
          <Brand />
          <button onClick={() => go("C13")}>Haqqımızda və dəstək</button>
          <button onClick={() => go("C14")}>Məxfilik və şərtlər</button>
          <button onClick={() => go("L07")}>Mağazanızı əlavə edin</button>
          <button onClick={() => go("P01")}>Ekran xəritəsi</button>
        </footer>
      </main>
      <div className="mobile bottom">
        {[House, Sofa, Box, MessagesSquare].map((Icon, i) => (
          <button
            key={i}
            onClick={() => go(["C01", "C02", "A01/scan", "C10"][i])}
          >
            <Icon />
            {["Ana səhifə", "Mebellər", "Otaq", "Sorğular"][i]}
          </button>
        ))}
        {!!data.compare.length && s !== "C04" && (
          <button onClick={() => go("C04")}>
            <Scale />
            Müqayisə ({data.compare.length})
          </button>
        )}
      </div>
      {!!data.compare.length && s !== "C04" && (
        <div className="floating">
          <LinkBtn to="C04">
            <Scale />
            Müqayisə et ({data.compare.length})
          </LinkBtn>
        </div>
      )}
    </>
  );
}
export default function Home() {
  const model = useModel();
  const { screen: s, arg, detail } = model;
  useEffect(() => {
    if (arg === "search") document.getElementById("search")?.focus();
  }, [s, arg, model.ready]);
  const valid = Object.hasOwn(titles, s);
  return (
    <Context.Provider value={model}>
      <div key={[s, arg, detail, model.ready].join("/")} className="screen">
        {(s === "A01" && arg === "scan") ||
        (s === "A03" && arg === "tour" && !model.scan) ? (
          <Scan />
        ) : s === "A03" ? (
          model.ready ? (
            <Studio />
          ) : null
        ) : valid && s.startsWith("L") ? (
          <Auth />
        ) : s === "menu" || (valid && s.startsWith("S")) ? (
          <Merchant />
        ) : valid && s.startsWith("M") ? (
          <Prototype />
        ) : (
          <Buyer />
        )}
      </div>
    </Context.Provider>
  );
}
