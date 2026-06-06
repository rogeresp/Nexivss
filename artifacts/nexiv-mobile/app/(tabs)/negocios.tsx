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
import { useGetDeals } from "@workspace/api-client-react";
import { Feather } from "@expo/vector-icons";

const STAGES = [
  "Todos",
  "Prospecção",
  "Qualificação",
  "Proposta",
  "Negociação",
  "Fechado",
];

function fmtCompact(value: number) {
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}K`;
  return `R$ ${value.toFixed(0)}`;
}

export default function NegociosScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [activeStage, setActiveStage] = useState("Todos");

  const { data: deals = [], isLoading, refetch, isRefetching } = useGetDeals();

  const filtered =
    activeStage === "Todos"
      ? deals
      : deals.filter((d) => d.stage === activeStage);

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;
  const s = ss(colors);

  const tempColor = (t: string) => {
    if (t === "quente") return colors.rose;
    if (t === "morno") return colors.amber;
    return colors.mutedForeground;
  };

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <View style={[s.header, { paddingTop: topPad + 16 }]}>
        <Text style={s.title}>Negócios</Text>
        <View style={[s.countBadge, { backgroundColor: colors.muted }]}>
          <Text style={[s.countText, { color: colors.mutedForeground }]}>
            {filtered.length}
          </Text>
        </View>
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={STAGES}
        keyExtractor={(item) => item}
        style={s.filterList}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
        renderItem={({ item }) => {
          const active = item === activeStage;
          return (
            <TouchableOpacity
              onPress={() => setActiveStage(item)}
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
              <Feather name="briefcase" size={36} color={colors.mutedForeground} />
              <Text style={s.emptyTitle}>Nenhum negócio</Text>
              <Text style={s.emptyText}>
                {activeStage === "Todos"
                  ? "Crie seu primeiro negócio no dashboard."
                  : `Não há negócios em "${activeStage}".`}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={s.cardTop}>
                <View style={{ flex: 1 }}>
                  <Text style={s.cardTitle} numberOfLines={2}>
                    {item.title}
                  </Text>
                  {item.clientName && (
                    <Text style={[s.cardSub, { color: colors.mutedForeground }]}>
                      {item.clientName}
                    </Text>
                  )}
                </View>
                <View
                  style={[
                    s.tempDot,
                    { backgroundColor: tempColor(item.temperature) },
                  ]}
                />
              </View>
              <View style={s.cardBottom}>
                <View style={[s.stagePill, { backgroundColor: colors.muted }]}>
                  <Text style={[s.stagePillText, { color: colors.mutedForeground }]}>
                    {item.stage}
                  </Text>
                </View>
                {item.propertyTitle && (
                  <Text style={[s.cardSub, { color: colors.mutedForeground, flex: 1 }]} numberOfLines={1}>
                    {item.propertyTitle}
                  </Text>
                )}
                <Text style={[s.cardValue, { color: colors.primary }]}>
                  {fmtCompact(item.value)}
                </Text>
              </View>
            </View>
          )}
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
    title: {
      fontSize: 24,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    countBadge: {
      borderRadius: 12,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    countText: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
    },
    filterList: { marginBottom: 8, flexGrow: 0 },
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
    cardTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
    cardTitle: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 2,
    },
    cardSub: { fontSize: 12, fontFamily: "Inter_400Regular" },
    tempDot: { width: 8, height: 8, borderRadius: 4, marginTop: 4 },
    cardBottom: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    stagePill: {
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 6,
    },
    stagePillText: { fontSize: 10, fontFamily: "Inter_500Medium" },
    cardValue: {
      fontSize: 13,
      fontFamily: "Inter_700Bold",
      marginLeft: "auto",
    },
    empty: {
      alignItems: "center",
      justifyContent: "center",
      paddingTop: 80,
      gap: 10,
    },
    emptyTitle: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    emptyText: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
      paddingHorizontal: 32,
    },
  });
}
