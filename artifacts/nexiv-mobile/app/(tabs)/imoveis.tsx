import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useGetProperties } from "@workspace/api-client-react";
import { Feather } from "@expo/vector-icons";

const CATS = ["Todos", "Apartamento", "Casa", "Terreno", "Área", "Comercial"];

function fmtBRL(value: number) {
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}K`;
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(value);
}

const statusColors: Record<string, { bg: string; text: string }> = {};

export default function ImoveisScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [activeCategory, setActiveCategory] = useState("Todos");

  const { data: properties = [], isLoading, refetch, isRefetching } = useGetProperties();

  const filtered =
    activeCategory === "Todos"
      ? properties
      : properties.filter((p) => p.category === activeCategory);

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;
  const s = ss(colors);

  const statusBg = (status: string) => {
    if (status === "Disponível") return { bg: colors.emeraldSoft, text: colors.emerald };
    if (status === "Em negociação") return { bg: colors.amberSoft, text: colors.amber };
    return { bg: colors.muted, text: colors.mutedForeground };
  };

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <View style={[s.header, { paddingTop: topPad + 16 }]}>
        <Text style={s.title}>Imóveis</Text>
        <View style={[s.countBadge, { backgroundColor: colors.muted }]}>
          <Text style={[s.countText, { color: colors.mutedForeground }]}>
            {filtered.length}
          </Text>
        </View>
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATS}
        keyExtractor={(item) => item}
        style={{ flexGrow: 0, marginBottom: 8 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        renderItem={({ item }) => {
          const active = item === activeCategory;
          return (
            <TouchableOpacity
              onPress={() => setActiveCategory(item)}
              style={[
                s.filterChip,
                {
                  backgroundColor: active ? colors.primary : colors.muted,
                  borderColor: active ? colors.primary : colors.border,
                },
              ]}
            >
              <Text
                style={[
                  s.filterText,
                  { color: active ? colors.primaryForeground : colors.mutedForeground },
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          );
        }}
      />

      {isLoading ? (
        <View style={s.loading}>
          <ActivityIndicator color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          scrollEnabled={!!filtered.length}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: bottomPad + 90,
            paddingTop: 8,
            gap: 10,
          }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.primary}
            />
          }
          ListEmptyComponent={
            <View style={s.empty}>
              <Feather name="home" size={36} color={colors.mutedForeground} />
              <Text style={s.emptyTitle}>Nenhum imóvel</Text>
              <Text style={s.emptyText}>
                {activeCategory === "Todos"
                  ? "Adicione imóveis no portal web."
                  : `Nenhum imóvel na categoria "${activeCategory}".`}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const sc = statusBg(item.status);
            return (
              <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={s.cardHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.cardTitle} numberOfLines={2}>{item.title}</Text>
                    <View style={s.locationRow}>
                      <Feather name="map-pin" size={11} color={colors.mutedForeground} />
                      <Text style={[s.locationText, { color: colors.mutedForeground }]}>
                        {[item.city, item.state].filter(Boolean).join(", ") || "Localização não informada"}
                      </Text>
                    </View>
                  </View>
                  <View style={[s.statusBadge, { backgroundColor: sc.bg }]}>
                    <Text style={[s.statusText, { color: sc.text }]}>{item.status}</Text>
                  </View>
                </View>
                <View style={s.cardFooter}>
                  <View style={[s.catPill, { backgroundColor: colors.muted }]}>
                    <Text style={[s.catText, { color: colors.mutedForeground }]}>{item.category}</Text>
                  </View>
                  {item.area > 0 && (
                    <Text style={[s.meta, { color: colors.mutedForeground }]}>
                      {item.area}m²
                    </Text>
                  )}
                  {item.bedrooms && item.bedrooms > 0 && (
                    <Text style={[s.meta, { color: colors.mutedForeground }]}>
                      {item.bedrooms} dorm.
                    </Text>
                  )}
                  <Text style={[s.price, { color: colors.primary, marginLeft: "auto" as any }]}>
                    {fmtBRL(item.price)}
                  </Text>
                </View>
                {item.ownerName && (
                  <Text style={[s.ownerText, { color: colors.mutedForeground }]}>
                    Proprietário: {item.ownerName}
                  </Text>
                )}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

function ss(colors: any) {
  return StyleSheet.create({
    container: { flex: 1 },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingBottom: 14,
      gap: 10,
    },
    title: { fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground },
    countBadge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 },
    countText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 20,
      borderWidth: 1,
    },
    filterText: { fontSize: 12, fontFamily: "Inter_500Medium" },
    loading: { flex: 1, alignItems: "center", justifyContent: "center" },
    card: {
      borderRadius: 14,
      borderWidth: 1,
      padding: 14,
      gap: 10,
    },
    cardHeader: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
    cardTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold", color: colors.foreground, marginBottom: 4 },
    locationRow: { flexDirection: "row", alignItems: "center", gap: 3 },
    locationText: { fontSize: 11, fontFamily: "Inter_400Regular" },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    statusText: { fontSize: 10, fontFamily: "Inter_500Medium" },
    cardFooter: { flexDirection: "row", alignItems: "center", gap: 8 },
    catPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
    catText: { fontSize: 10, fontFamily: "Inter_500Medium" },
    meta: { fontSize: 11, fontFamily: "Inter_400Regular" },
    price: { fontSize: 14, fontFamily: "Inter_700Bold" },
    ownerText: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: -4 },
    empty: {
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 80,
      gap: 10,
    },
    emptyTitle: { fontSize: 16, fontFamily: "Inter_600SemiBold", color: colors.foreground },
    emptyText: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      paddingHorizontal: 32,
    },
  });
}
