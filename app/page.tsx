"use client";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { DropdownMenu } from "radix-ui";
import {
  ChevronDown,
  Heart,
  Search,
  UserRound,
  House,
  Sofa,
  Box,
  MessagesSquare,
  ScanLine,
  Menu,
  Store,
  ArrowUpRight,
  Scale,
  ShoppingBag,
} from "lucide-react";
import { Context, go, useDemo, useModel } from "@/lib/demo";
import { Brand, Seller, LinkBtn } from "@/components/common";
import { Cart } from "@/components/cart";
import { BuyerFooter } from "@/components/home-details";
import { Categories, Catalog } from "@/components/catalog";
import { Lists, ProductView, Stores, Requests } from "@/components/buyer";
import { Room } from "@/components/room";
import { Merchant } from "@/components/merchant";
import { Auth, Profile, Support } from "@/components/profile";
import { StatePage, Prototype } from "@/components/prototype";
import { titles } from "@/lib/screens";
import "./screens.css";
import "./site.css";
import "./design.css";
import "./refinements.css";
import "@astryxdesign/core/astryx.css";
import "./home.css";
const Scan = dynamic(() => import("@/components/studio/scan"), {
  ssr: false,
  loading: () => <div className="studioWait">Otaq skanı açılır…</div>,
});
const Studio = dynamic(() => import("@/components/studio/editor"), {
  ssr: false,
  loading: () => <div className="studioWait">Studiya açılır…</div>,
});
function BrowseMenu({ mobile = false }: { mobile?: boolean }) {
  const { data } = useDemo();
  const links = mobile
    ? [
        { to: "C06", label: "Mağazalar", icon: Store },
        { to: "C10", label: "Sorğular", icon: MessagesSquare },
        {
          to: "C04",
          label: "Müqayisə",
          icon: Scale,
          count: data.compare.length,
        },
        { to: "A03", label: "3D studiya", icon: Box },
        { to: "C12", label: "Profil", icon: UserRound },
        { to: "L06", label: "Mağaza girişi", icon: ArrowUpRight },
      ]
    : [
        { to: "C02", label: "Bütün mebellər", icon: Sofa },
        { to: "C15", label: "Otağa görə kateqoriyalar", icon: House },
        { to: "C16", label: "Masalar", icon: Sofa },
      ];
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={mobile ? "mobile navTrigger" : "navTrigger"}
      >
        {mobile ? <Menu /> : "Mebellər"} {mobile ? "Menyu" : <ChevronDown />}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="browseMenu"
          align={mobile ? "end" : "start"}
          sideOffset={10}
          collisionPadding={12}
        >
          {links.map(({ to, label, icon: Icon, count }) => (
            <DropdownMenu.Item key={to} onSelect={() => go(to)}>
              <Icon />
              <span>{label}</span>
              {!!count && <b>{count}</b>}
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const mobileDestinations = [
  { to: "C01", label: "Ana səhifə", icon: House, screens: ["C01"] },
  {
    to: "C02",
    label: "Mebellər",
    icon: Sofa,
    screens: ["C02", "C03", "C15", "C16", "filters"],
  },
  {
    to: "A01/scan",
    label: "Otağı skan et",
    icon: ScanLine,
    screens: ["A01", "A02"],
  },
  { to: "C05", label: "Seçilmişlər", icon: Heart, screens: ["C05"] },
];

function Buyer() {
  const { screen: s, data, cartCount } = useDemo();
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
    C17: <Cart />,
  };
  function focus() {
    if (!catalog) go("C02/search");
    else document.getElementById("search")?.focus();
  }
  return (
    <>
      <a
        className="skipLink"
        href="#content"
        onClick={(event) => {
          event.preventDefault();
          const main = document.getElementById("content");
          main?.focus();
          main?.scrollIntoView();
        }}
      >
        Məzmuna keç
      </a>
      <header className="buyerHeader">
        <div className="wrap">
          <Brand />
          <nav aria-label="Əsas menyu">
            <BrowseMenu />
            <a
              href="#C06"
              aria-current={["C06", "C07"].includes(s) ? "page" : undefined}
            >
              Mağazalar
            </a>
            <a href="#A01/scan">
              <ScanLine /> Otağı skan et
            </a>
          </nav>
          <div className="actions">
            <button onClick={focus} aria-label="Axtarış">
              <Search />
              Axtarış
            </button>
            <button onClick={() => go("C05")} aria-label="Seçilmişlər">
              <Heart />
              Seçilmişlər {data.saved.length || ""}
            </button>
            <button onClick={() => go("C12")} aria-label="Profil">
              <UserRound />
              Profil
            </button>
            <Seller />
          </div>
          <a
            className="buyerCartLink"
            href="#C17"
            aria-current={s === "C17" ? "page" : undefined}
            aria-label={cartCount ? "Səbət, " + cartCount + " ədəd" : "Səbət"}
          >
            <ShoppingBag aria-hidden />
            <span>Səbət</span>
            {cartCount > 0 && <b aria-hidden>{cartCount}</b>}
          </a>
          <BrowseMenu mobile />
        </div>
      </header>
      <main className="wrap buyerMain" id="content" tabIndex={-1}>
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
        <BuyerFooter />
      </main>
      <nav className="mobile bottom buyerBottom" aria-label="Mobil menyu">
        {mobileDestinations.map(({ to, label, icon: Icon, screens }) => (
          <a
            key={to}
            href={"#" + to}
            aria-current={screens.includes(s) ? "page" : undefined}
          >
            <span>
              <Icon />
              {to === "C05" && !!data.saved.length && (
                <i>{data.saved.length}</i>
              )}
            </span>
            {label}
          </a>
        ))}
      </nav>
      {!!data.compare.length &&
        ["C02", "C03", "C16", "filters"].includes(s) && (
          <div className="floating compareTray">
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
