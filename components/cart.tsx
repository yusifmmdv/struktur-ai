import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { option, stocks, useDemo } from "@/lib/demo";
import { All, Photo, Title, money, productModel } from "./common";

export function Cart() {
  const { data, all, cartCount, updateCart } = useDemo();
  const lines = data.cart.map((line) => {
    const base = all.find((item) => item.id === line.id);
    const variant = base?.colors.indexOf(line.color) ?? -1;
    const product = base ? option(base, line.color) : null;
    const available =
      product?.status === "Aktiv" &&
      variant >= 0 &&
      product.stock !== stocks[2];
    return { ...line, variant, product, available };
  });
  const total = lines.reduce(
    (sum, line) =>
      sum +
      (line.available && line.product ? line.quantity * line.product.price : 0),
    0,
  );

  return (
    <div className="cartPage">
      <Title title="Səbət" sub={cartCount ? cartCount + " ədəd" : undefined}>
        <All />
      </Title>
      {lines.length === 0 ? (
        <div className="cartEmpty">
          <ShoppingBag aria-hidden />
          <h3>Səbətiniz boşdur</h3>
          <p>Kataloqdan bəyəndiyiniz mebeli əlavə edin.</p>
        </div>
      ) : (
        <div className="cartLayout">
          <ul className="cartLines" aria-label="Səbətdəki məhsullar">
            {lines.map(
              ({ id, color, quantity, product, available, variant }) => {
                const name = product ? productModel(product) : "Məhsul";
                return (
                  <li key={JSON.stringify([id, color])} className="cartLine">
                    {product && variant >= 0 ? (
                      <a className="cartItem" href={`#C03/${id}/${variant}`}>
                        <Photo x={product} />
                        <span>
                          <b>{name}</b>
                          <small>
                            {product.type} · {color}
                          </small>
                          <small>{product.shop}</small>
                        </span>
                      </a>
                    ) : (
                      <span className="cartItem">
                        {name} · {color}
                      </span>
                    )}
                    <div className="cartLineInfo">
                      {available && product ? (
                        <strong>{money(product.price * quantity)}</strong>
                      ) : (
                        <span className="cartUnavailable">Əlçatan deyil</span>
                      )}
                      {product && available && product.stock === stocks[1] && (
                        <>
                          <small>{product.stock}</small>
                          <a href={`#C08/${id}/${variant}`}>Stoku soruş</a>
                        </>
                      )}
                    </div>
                    <div className="cartQty" aria-label={name + " miqdarı"}>
                      <button
                        type="button"
                        disabled={quantity <= 1}
                        aria-label={name + " miqdarını azalt"}
                        onClick={() => updateCart(id, color, -1)}
                      >
                        <Minus />
                      </button>
                      <span>{quantity}</span>
                      <button
                        type="button"
                        disabled={!available || quantity >= 99}
                        aria-label={name + " miqdarını artır"}
                        onClick={() => updateCart(id, color, 1)}
                      >
                        <Plus />
                      </button>
                    </div>
                    <button
                      className="cartRemove"
                      type="button"
                      aria-label={name + " səbətdən sil"}
                      onClick={() => updateCart(id, color, -quantity)}
                    >
                      <Trash2 />
                    </button>
                  </li>
                );
              },
            )}
          </ul>
          <div className="cartSummary">
            <h3>Səbətin cəmi</h3>
            <strong role="status">{money(total)}</strong>
            <p>Demo səbət. Sifariş və ödəniş qəbul edilmir.</p>
          </div>
        </div>
      )}
    </div>
  );
}
