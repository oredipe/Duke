import { Rating, Reviews } from "./Reviews";
import { useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../../ui/Grove";
import { SearchField, Action, s, Title, Copy, Toggle } from "../Kit";
import {
  productSelection,
  catalogue,
  price,
  product,
  sellers,
  type Product,
} from "./model";
import { Choice, Photo, money, Wish, gallery } from "./ShopKit";
import type { Market } from "./useMarket";
const species = ["All", "Dogs", "Cats", "Other pets"];
function Species({ m }: { m: Market }) {
  return (
    <View style={ui.row}>
      {species.map((label) => (
        <Choice
          key={label}
          label={label}
          active={m.species === label}
          press={() => m.choose(label)}
        />
      ))}
    </View>
  );
}
function Cards({ m, list }: { m: Market; list: Product[] }) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        flexWrap: "wrap",
        rowGap: 18,
      }}
    >
      {list.map((p) => {
        const { variant, quantity } = productSelection(m.cart, p),
          l = { id: p.id, variant, qty: 1 },
          v = p.variants[variant]!;
        return (
          <View key={p.id} style={{ width: "48%", gap: 4 }}>
            <Action
              label={p.name}
              style={{ flexDirection: "column", alignItems: "stretch" }}
              onPress={() => m.go({ page: "Product", id: p.id })}
            >
              <View
                style={{
                  aspectRatio: 1,
                  width: "100%",
                  borderRadius: 20,
                  overflow: "hidden",
                  backgroundColor: c.subtle,
                }}
              >
                <Photo id={p.id} />
              </View>
              <Text style={ui.label}>{p.name}</Text>
              <Rating m={m} target={{ kind: "Product", id: p.id }} />
            </Action>
            <View style={{ position: "absolute", top: 0, right: 0 }}>
              <Wish m={m} id={p.id} />
            </View>
            <View style={s.row}>
              <View style={s.fill}>
                <Text style={[ui.label, { color: c.plum, fontSize: 16 }]}>
                  {money(price(l, m.changed))}
                </Text>
                <Text style={s.small}>{v.stock ? v.name : "Out of stock"}</Text>
              </View>
              {!!v.stock && (
                <Action
                  label={
                    quantity
                      ? p.name + " in cart. View cart"
                      : "Quick add " + p.name
                  }
                  onPress={() =>
                    quantity ? m.go({ page: "Cart" }) : m.adjust(l, 1)
                  }
                  style={{ alignItems: "center", justifyContent: "flex-end" }}
                >
                  <View
                    style={[
                      s.center,
                      {
                        width: 32,
                        height: 32,
                        borderRadius: 16,
                        backgroundColor: quantity ? c.peach : c.subtle,
                      },
                    ]}
                  >
                    <Icon name={quantity ? "check" : "plus"} width={18} />
                  </View>
                </Action>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
function Detail({ m, id }: { m: Market; id: number }) {
  const [variant, pick] = useState(
      () => productSelection(m.cart, product(id)).variant,
    ),
    [view, setView] = useState(0);
  const p = product(id),
    { quantity } = productSelection(m.cart, p, variant),
    seller = sellers[p.seller],
    v = p.variants[variant]!,
    l = { id, variant, qty: 1 };
  return (
    <View style={[s.pad, { paddingTop: 12, gap: 12 }]}>
      <View
        style={{
          borderRadius: 24,
          overflow: "hidden",
          width: "100%",
          aspectRatio: 1,
        }}
      >
        <Photo id={id} view={view} />
        <View style={{ position: "absolute", right: 8, top: 8 }}>
          <Wish m={m} id={id} />
        </View>
      </View>
      <View style={[s.row, s.center]}>
        {gallery(id).map((label, i) => (
          <Action
            key={label}
            label={label}
            selected={view === i}
            onPress={() => setView(i)}
            style={{
              width: 60,
              height: 60,
              borderWidth: 2,
              borderColor: view === i ? c.plum : c.line,
              borderRadius: 16,
            }}
          >
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 11,
                overflow: "hidden",
              }}
            >
              <Photo id={id} view={i} />
            </View>
          </Action>
        ))}
      </View>
      <View>
        <Text
          accessibilityRole="header"
          style={[s.title, { fontSize: 28, lineHeight: 35, marginBottom: 4 }]}
        >
          {p.name}
        </Text>
        <Text
          style={[ui.body, { fontSize: 15, lineHeight: 21, color: c.muted }]}
        >
          {p.description}
        </Text>
        <View style={[s.row, { marginVertical: -4 }]}>
          <Action
            label="Read product reviews"
            onPress={() =>
              m.go({ page: "All reviews", target: { kind: "Product", id } })
            }
          >
            <Rating m={m} target={{ kind: "Product", id }} />
          </Action>
          <Text style={s.small}>·</Text>
          <Text
            accessibilityLiveRegion="polite"
            style={[s.small, { color: v.stock ? c.muted : c.error }]}
          >
            {v.stock ? v.stock + " in stock" : "Out of stock"}
          </Text>
        </View>
        <Text style={[ui.heading, { color: c.plum, fontSize: 24 }]}>
          {money(price(l, m.changed))}
        </Text>
      </View>
      <View style={ui.row}>
        {p.variants.map((option, i) => (
          <Choice
            key={option.name}
            label={option.name}
            active={i === variant}
            press={() => pick(i)}
          />
        ))}
      </View>
      {quantity > 0 ? (
        <View
          style={[
            s.row,
            { backgroundColor: c.blush, borderRadius: 16, gap: 0 },
          ]}
        >
          <Action
            label={
              quantity === 1
                ? "Remove selected size from cart"
                : "Decrease quantity"
            }
            icon="minus"
            onPress={() => m.adjust(l, -1)}
          />
          <Action
            label={quantity + " in cart. View cart"}
            style={s.fill}
            onPress={() => m.go({ page: "Cart" })}
          >
            <Icon name="check" width={18} />
            <Text
              accessibilityLiveRegion="polite"
              style={[ui.label, { color: c.plum }]}
            >
              {quantity} in cart
            </Text>
          </Action>
          {quantity < v.stock ? (
            <Action
              label="Increase quantity"
              icon="plus"
              onPress={() => m.adjust(l, 1)}
            />
          ) : (
            <Text
              accessibilityLabel="Stock limit reached"
              style={[s.small, { paddingRight: 12 }]}
            >
              Max
            </Text>
          )}
        </View>
      ) : (
        <Button
          disabled={!v.stock}
          label={v.stock ? "Add to cart" : "Out of stock"}
          onPress={() => m.adjust(l, 1)}
        />
      )}
      <Action
        label={seller.name}
        icon="store"
        onPress={() => m.go({ page: "Merchant", id: p.seller })}
      >
        <Text style={[ui.label, s.fill]}>{seller.name}</Text>
        <Icon name="next" />
      </Action>
      <Copy small>
        Delivery in {seller.eta} from {seller.area}, Lagos. Request a return
        within 7 days of delivery in this demo.
      </Copy>
      <Reviews m={m} target={{ kind: "Product", id }} />
    </View>
  );
}
function StoreProfile({ m, id }: { m: Market; id: number }) {
  const seller = sellers[id]!;
  const tab =
    m.route.page === "Merchant" ? (m.route.tab ?? "Products") : "Products";
  const target = { kind: "Store" as const, id };
  return (
    <View style={s.pad}>
      <View
        style={{
          padding: 18,
          borderRadius: 24,
          backgroundColor: c.ivory,
          gap: 12,
        }}
      >
        <View style={s.row}>
          <View
            style={[
              s.center,
              {
                backgroundColor: c.blush,
                width: 54,
                height: 54,
                borderRadius: 18,
              },
            ]}
          >
            <Icon name="store" width={29} color={c.plum} />
          </View>
          <View style={s.fill}>
            <Text style={ui.heading}>{seller.name}</Text>
            <Text style={s.small}>{seller.area}, Lagos</Text>
          </View>
        </View>
        <Copy>{seller.bio}</Copy>
        <View style={[s.row, { flexWrap: "wrap" }]}>
          <Rating m={m} target={target} />
          <Text style={s.small}>· Sample store</Text>
        </View>
      </View>
      <View style={[s.row, s.line, { gap: 0 }]}>
        {["Products", "Reviews", "About"].map((label) => (
          <Action
            key={label}
            label={label}
            selected={tab === label}
            onPress={() => m.selectStoreTab(label)}
            style={[
              s.fill,
              {
                borderBottomWidth: 3,
                borderBottomColor: tab === label ? c.plum : "transparent",
              },
            ]}
          >
            <Text
              style={[
                ui.label,
                { fontSize: 14, color: tab === label ? c.plum : c.muted },
              ]}
            >
              {label}
            </Text>
          </Action>
        ))}
      </View>
      {tab === "Products" ? (
        <Cards m={m} list={catalogue.filter((p) => p.seller === id)} />
      ) : tab === "Reviews" ? (
        <Reviews m={m} target={target} />
      ) : (
        <>
          <Text style={ui.heading}>Opening hours</Text>
          <Copy>
            {id === 0
              ? "Monday to Saturday · 9 am – 6 pm"
              : "Monday to Friday · 8 am – 5 pm"}{" "}
            WAT
          </Copy>
          <Text style={ui.heading}>Delivery</Text>
          <Copy>
            Ships from {seller.area}, Lagos in {seller.eta}. Delivery from{" "}
            {money(seller.fee)}.
          </Copy>
          <Text style={ui.heading}>Returns</Text>
          <Copy>
            Request a return from My orders within 7 days of delivery. Select
            the item and tell us what happened.
          </Copy>
          <Copy small>Fictional store information and policies.</Copy>
        </>
      )}
    </View>
  );
}
export function Catalogue({
  m,
  pet,
}: {
  m: Market;
  pet?: { name: string; species: string };
}) {
  const r = m.route;
  if (r.page === "Product") return <Detail key={r.id} m={m} id={r.id} />;
  if (r.page === "All reviews")
    return (
      <View style={s.pad}>
        <Reviews m={m} target={r.target} all />
      </View>
    );
  if (r.page === "Merchant") return <StoreProfile key={r.id} m={m} id={r.id} />;
  if (r.page === "Wishlist")
    return (
      <View style={s.pad}>
        {m.wishlist.length ? (
          <Cards
            m={m}
            list={catalogue.filter((p) => m.wishlist.includes(p.id))}
          />
        ) : (
          <>
            <Title>No favourites yet</Title>
            <Copy>
              Tap the heart on a product to save it here for this session.
            </Copy>
            <Button label="Browse products" onPress={m.home} />
          </>
        )}
      </View>
    );
  const filtered = catalogue.filter(
    (p) => m.species === "All" || p.pets.some((a) => a === m.species),
  );
  if (r.page === "Search") {
    const list = filtered.filter(
      (p) =>
        (!m.inStock || p.variants.some((v) => v.stock)) &&
        (m.category === "All" || p.category === m.category) &&
        [p.name, p.category, p.description, sellers[p.seller].name, ...p.pets]
          .join(" ")
          .toLowerCase()
          .includes(m.query.trim().toLowerCase()),
    );
    if (m.sort !== "Featured")
      list.sort(
        (a, b) =>
          (a.variants[0]!.price - b.variants[0]!.price) *
          (m.sort === "Lowest first" ? 1 : -1),
      );
    return (
      <View style={s.pad}>
        <SearchField
          label="Search pet supplies"
          autoFocus
          value={m.query}
          onChangeText={m.search}
        />
        {!m.query && !!m.recent.length && (
          <View style={ui.row}>
            <Text style={s.small}>Recent</Text>
            {m.recent.map((q) => (
              <Action key={q} label={q} onPress={() => m.search(q)} />
            ))}
          </View>
        )}
        <Species m={m} />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.row}
        >
          {["All", ...new Set(catalogue.map((p) => p.category))].map((k) => (
            <Choice
              key={k}
              label={k === "All" ? "All categories" : k}
              active={k === m.category}
              press={() => m.filter(k)}
            />
          ))}
        </ScrollView>
        <Toggle
          label="In stock only"
          on={m.inStock}
          toggle={() => m.stockOnly(!m.inStock)}
        />
        <View style={ui.row}>
          {["Featured", "Lowest first", "Highest first"].map((k) => (
            <Choice
              key={k}
              label={k}
              active={k === m.sort}
              press={() => m.sortBy(k)}
            />
          ))}
        </View>
        {list.length ? (
          <Cards m={m} list={list} />
        ) : (
          <>
            <Text style={ui.heading}>No matches</Text>
            <Button
              secondary
              label="Reset filters"
              onPress={() => {
                m.choose("All");
                m.search("");
                m.filter("All");
                m.stockOnly(false);
                m.sortBy("Featured");
              }}
            />
          </>
        )}
      </View>
    );
  }
  const preference = pet?.species.toLowerCase();
  const preferred =
    preference === "cat"
      ? "Cats"
      : preference === "dog"
        ? "Dogs"
        : pet
          ? "Other pets"
          : undefined;
  const personalized = m.species === "All" && preferred;
  const list = personalized
    ? filtered.filter((p) => p.pets.includes(personalized))
    : filtered;
  const more = filtered.filter((p) => !list.includes(p));
  const hero = product(
    m.species === "Other pets" || personalized === "Other pets"
      ? 6
      : m.species === "Cats" || personalized === "Cats"
        ? 3
        : 2,
  );
  return (
    <View style={[s.pad, { paddingTop: 6, gap: 14 }]}>
      <Action
        label="Search pet supplies"
        icon="search"
        style={{
          backgroundColor: c.subtle,
          borderRadius: 18,
          paddingHorizontal: 16,
        }}
        onPress={() => m.go({ page: "Search" })}
      >
        <Text style={[ui.body, s.fill, { color: c.muted }]}>
          Search pet supplies
        </Text>
      </Action>
      <Species m={m} />
      <Action
        label={"Featured " + hero.name}
        onPress={() => m.go({ page: "Product", id: hero.id })}
        style={{
          overflow: "hidden",
          borderRadius: 24,
          backgroundColor: c.plum,
          gap: 0,
        }}
      >
        <View style={{ width: "52%", padding: 17, gap: 9 }}>
          <Text
            style={[
              ui.label,
              { color: c.lilac, fontSize: 11, letterSpacing: 1.5 },
            ]}
          >
            IN FOCUS
          </Text>
          <Text style={[ui.heading, { color: c.ivory }]}>{hero.name}</Text>
          <View style={s.row}>
            <Text style={[ui.label, { color: c.peach }]}>Shop now</Text>
            <Icon name="next" color={c.peach} width={16} />
          </View>
        </View>
        <View style={{ width: "48%", aspectRatio: 1 }}>
          <Photo id={hero.id} />
        </View>
      </Action>
      <Text style={ui.heading}>
        {personalized
          ? "Picks for " + pet?.name
          : m.species === "All"
            ? "Everyday favourites"
            : "For " + m.species.toLowerCase()}
      </Text>
      <Cards m={m} list={list} />
      {!!more.length && (
        <>
          <Text style={ui.heading}>More from the store</Text>
          <Cards m={m} list={more} />
        </>
      )}
      <Copy small>Fictional shops and prices. Purchases are simulated.</Copy>
    </View>
  );
}
