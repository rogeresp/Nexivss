import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import {
  useGetDeals,
  useGetClients,
  useGetOpportunities,
} from "@workspace/api-client-react";
import { Feather } from "@expo/vector-icons";

const DEAL_STAGES = [
  "Prospecção",
  "Qualificação",
  "Proposta",
  "Negociação",
  "Fechado",
];

function fmtBRL(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(value);
}

function fmtCompact(value: number) {
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}K`;
  return fmtBRL(value);
}

export default function DashboardScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const { data: deals = [], isLoading: dealsLoading } = useGetDeals();
  const { data: clients = [], isLoading: clientsLoading } = useGetClients();
  const { data: opportunities = [] } = useGetOpportunities();

  const isLoading = dealsLoading || clientsLoading;

  const activeDeals = deals.filter((d) => d.stage !== "Fechado");
  const hotClients = clients.filter((c) => c.temperature === "quente");
  const pipelineTotal = deals.reduce((s, d) => s + d.value, 0);

  const stageTotals = DEAL_STAGES.map((s) => ({
    stage: s,
    count: deals.filter((d) => d.stage === s).length,
    value: deals
      .filter((d) => d.stage === s)
      .reduce((a, b) => a + b.value, 0),
  }));
  const maxStageValue = Math.max(...stageTotals.map((s) => s.value), 1);

  const recentDeals = [...deals]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 4);

  const s = styles(colors);

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;

  if (isLoading) {
    return (
      <View style={[s.loadingContainer, { paddingTop: topPad, backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: bottomPad + 90 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[s.header, { paddingTop: topPad + 16 }]}>
        <View>
          <Text style={s.eyebrow}>Centro de Comando</Text>
          <Text style={s.headerTitle}>Pipeline NEXIV</Text>
        </View>
        <View style={[s.badge, { backgroundColor: colors.emeraldSoft }]}>
          <Text style={[s.badgeText, { color: colors.emerald }]}>
            {activeDeals.length} ativos
          </Text>
        </View>
      </View>

      <View style={s.statsGrid}>
        <StatCard
          label="Negócios ativos"
          value={String(activeDeals.length)}
          sub={`${deals.length} total`}
          icon="briefcase"
          accent={colors.emerald}
          accentBg={colors.emeraldSoft}
          colors={colors}
        />
        <StatCard
          label="Pipeline total"
          value={fmtCompact(pipelineTotal)}
          sub={`${activeDeals.length} em andamento`}
          icon="trending-up"
          accent={colors.foreground}
          accentBg={colors.muted}
          colors={colors}
        />
        <StatCard
          label="Oport. IA"
          value={String(opportunities.length)}
          sub="no workspace"
          icon="zap"
          accent={colors.amber}
          accentBg={colors.amberSoft}
          colors={colors}
        />
        <StatCard
          label="Clientes quentes"
          value={String(hotClients.length)}
          sub="ligar hoje"
          icon="flame"
          accent={colors.rose}
          accentBg={colors.roseSoft}
          colors={colors}
        />
      </View>

      <View style={s.section}>
        <Text style={s.sectionTitle}>Pipeline por etapa</Text>
        {stageTotals.map((st) => (
          <View key={st.stage} style={s.stageRow}>
            <Text style={[s.stageLabel, { width: 100 }]} numberOfLines={1}>
              {st.stage}
            </Text>
            <View style={s.stageBarBg}>
              <View
                style={[
                  s.stageBarFill,
                  {
                    width: `${(st.value / maxStageValue) * 100}%` as any,
                    backgroundColor: colors.primary,
                    opacity: st.value > 0 ? 1 : 0.15,
                  },
                ]}
              />
            </View>
            <Text style={s.stageCount}>{st.count}</Text>
          </View>
        ))}
      </View>

      {recentDeals.length > 0 && (
        <View style={s.section}>
          <Text style={s.sectionTitle}>Negócios recentes</Text>
          {recentDeals.map((deal) => (
            <View key={deal.id} style={s.dealRow}>
              <View
                style={[
                  s.dealTemp,
                  {
                    backgroundColor:
                      deal.temperature === "quente"
                        ? colors.rose
                        : deal.temperature === "morno"
                        ? colors.amber
                        : colors.muted,
                  },
                ]}
              />
              <View style={{ flex: 1 }}>
                <Text style={s.dealTitle} numberOfLines={1}>
                  {deal.title}
                </Text>
                <Text style={s.dealStage}>{deal.stage}</Text>
              </View>
              <Text style={[s.dealValue, { color: colors.primary }]}>
                {fmtCompact(deal.value)}
              </Text>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

function StatCard({
  label,
  value,
  sub,
  icon,
  accent,
  accentBg,
  colors,
}: {
  label: string;
  value: string;
  sub: string;
  icon: string;
  accent: string;
  accentBg: string;
  colors: any;
}) {
  return (
    <View style={[statCardStyles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
        <View style={{ flex: 1 }}>
          <Text style={[statCardStyles.label, { color: colors.mutedForeground }]}>{label}</Text>
          <Text style={[statCardStyles.value, { color: colors.foreground }]}>{value}</Text>
        </View>
        <View style={[statCardStyles.iconBox, { backgroundColor: accentBg }]}>
          <Feather name={icon as any} size={16} color={accent} />
        </View>
      </View>
      <Text style={[statCardStyles.sub, { color: colors.mutedForeground }]}>{sub}</Text>
    </View>
  );
}

const statCardStyles = StyleSheet.create({
  card: {
    width: "48%",
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
  },
  label: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  value: {
    fontSize: 24,
    fontFamily: "Inter_700Bold",
    marginBottom: 2,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sub: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    marginTop: 6,
  },
});

function styles(colors: any) {
  return StyleSheet.create({
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 20,
      paddingBottom: 16,
    },
    eyebrow: {
      fontSize: 11,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginBottom: 2,
    },
    headerTitle: {
      fontSize: 24,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    badge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 20,
    },
    badgeText: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      paddingHorizontal: 16,
      justifyContent: "space-between",
      marginBottom: 8,
    },
    section: {
      marginHorizontal: 16,
      marginBottom: 20,
      backgroundColor: colors.card,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
    },
    sectionTitle: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 14,
    },
    stageRow: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 10,
      gap: 8,
    },
    stageLabel: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    stageBarBg: {
      flex: 1,
      height: 6,
      backgroundColor: colors.muted,
      borderRadius: 3,
      overflow: "hidden",
    },
    stageBarFill: {
      height: 6,
      borderRadius: 3,
    },
    stageCount: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      width: 20,
      textAlign: "right",
    },
    dealRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      gap: 10,
    },
    dealTemp: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    dealTitle: {
      fontSize: 13,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
    },
    dealStage: {
      fontSize: 11,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 1,
    },
    dealValue: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
    },
  });
}
