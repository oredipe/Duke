import { useState } from "react";
import { View, Text, ScrollView } from "react-native";
import { colors as c } from "@duke/design";
import { Button, Icon, ui } from "../../ui/Grove";
import { SearchField, Action, s, Title, Copy, Toggle } from "../Kit";
import { catalogue, price, product, sellers, type Product } from "./model";
import { Choice, Photo, money, Wish } from "./ShopKit";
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
        const variant = Math.max(
            0,
            p.variants.findIndex((v) => v.stock > 0),
          ),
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
                  label={"Quick add " + p.name}
                  icon="plus"
                  onPress={() => m.adjust(l, 1)}
                  style={{ backgroundColor: c.subtle, borderRadius: 28 }}
                />
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}
function Detail({ m, id }: { m: Market; id: number }) {
  const [variant, pick] = useState(0),
    [zoom, setZoom] = useState(false);
  const p = product(id),
    seller = sellers[p.seller],
    v = p.variants[variant]!,
    l = { id, variant, qty: 1 };
  return (
    <View style={s.pad}>
      <View
        style={{
          borderRadius: 24,
          overflow: "hidden",
          width: "100%",
          aspectRatio: 1,
        }}
      >
        <Photo id={id} zoom={zoom} />
        <View style={{ position: "absolute", right: 8, top: 8 }}>
          <Wish m={m} id={id} />
        </View>
      </View>
      <View style={[s.row, s.center]}>
        {["Full view", "Detail"].map((label, i) => (
          <Choice
            key={label}
            label={label}
            active={zoom === !!i}
            press={() => setZoom(!!i)}
          />
        ))}
      </View>
      <Title>{p.name}</Title>
      <View style={s.row}>
        <Text style={[ui.heading, s.fill]}>{money(price(l, m.changed))}</Text>
        <Copy small>{v.stock ? v.stock + " in stock" : "Out of stock"}</Copy>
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
      <Button
        disabled={!v.stock}
        label={v.stock ? "Add to cart" : "Out of stock"}
        onPress={() => m.adjust(l, 1)}
      />
      <Copy>{p.description}</Copy>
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
      <Text style={ui.heading}>Reviews</Text>
      {m.reviews[id] && (
        <View style={ui.card}>
          <Copy>{m.reviews[id]}</Copy>
          <Copy small>You · Sample purchase</Copy>
        </View>
      )}
      <View style={ui.card}>
        <Copy>“{p.review}”</Copy>
        <Copy small>Fictional customer review</Copy>
      </View>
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
  if (r.page === "Merchant") {
    const seller = sellers[r.id]!;
    return (
      <View style={s.pad}>
        <Title>{seller.name}</Title>
        <Copy small>{seller.area}, Lagos · Sample merchant</Copy>
        <Copy>{seller.bio}</Copy>
        <Copy small>
          Delivers in {seller.eta}. Delivery from {money(seller.fee)}.
        </Copy>
        <Cards m={m} list={catalogue.filter((p) => p.seller === r.id)} />
      </View>
    );
  }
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
