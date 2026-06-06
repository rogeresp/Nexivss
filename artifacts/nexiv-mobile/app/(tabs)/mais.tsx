import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useAuth, useUser } from "@clerk/expo";
import {
  useGetOpportunities,
  useGetSwaps,
  useGetOwners,
  useDeleteOpportunity,
  getGetOpportunitiesQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Feather } from "@expo/vector-icons";

function fmtCompact(value: number) {
  if (value >= 1_000_000) return `R$ ${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `R$ ${(value / 1_000).toFixed(0)}K`;
  return `R$ ${value.toFixed(0)}`;
}

export default function MaisScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const { signOut } = useAuth();
  const { user } = useUser();
  const qc = useQueryClient();

  const { data: opportunities = [], isLoading: oppsLoading } = useGetOpportunities();
  const { data: swaps = [], isLoading: swapsLoading } = useGetSwaps();
  const { data: owners = [] } = useGetOwners();
  const { mutate: deleteOpp } = useDeleteOpportunity({
    mutation: {
      onSuccess: () => qc.invalidateQueries({ queryKey: getGetOpportunitiesQueryKey() }),
    },
  });

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;
  const s = ss(colors);

  const initials = user?.fullName
    ? user.fullName.split(" ").map((n: string) => n[0]).slice(0, 2).join("").toUpperCase()
    : user?.emailAddresses?.[0]?.emailAddress?.[0]?.toUpperCase() ?? "?";

  const handleSignOut = () => {
    Alert.alert("Sair", "Deseja sair da conta?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: () => signOut() },
    ]);
  };

  const handleDeleteOpp = (id: string) => {
    Alert.alert("Excluir oportunidade", "Confirmar exclusão?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: () => deleteOpp({ id }) },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: bottomPad + 90 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[s.header, { paddingTop: topPad + 16 }]}>
        <Text style={s.title}>Mais</Text>
      </View>

      <View style={[s.profileCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <View style={[s.avatar, { backgroundColor: colors.emeraldSoft }]}>
          <Text style={[s.avatarText, { color: colors.emerald }]}>{initials}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[s.userName, { color: colors.foreground }]} numberOfLines={1}>
            {user?.fullName ?? "Corretor NEXIV"}
          </Text>
          <Text style={[s.userEmail, { color: colors.mutedForeground }]} numberOfLines={1}>
            {user?.emailAddresses?.[0]?.emailAddress ?? ""}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleSignOut}
          style={[s.signOutBtn, { borderColor: colors.border }]}
        >
          <Feather name="log-out" size={16} color={colors.destructive} />
        </TouchableOpacity>
      </View>

      <View style={s.sectionHeader}>
        <Feather name="zap" size={14} color={colors.amber} />
        <Text style={[s.sectionTitle, { color: colors.foreground }]}>Oportunidades IA</Text>
        <View style={[s.count, { backgroundColor: colors.amberSoft }]}>
          <Text style={[s.countText, { color: colors.amber }]}>{opportunities.length}</Text>
        </View>
      </View>

      {oppsLoading ? (
        <View style={s.miniLoader}><ActivityIndicator size="small" color={colors.primary} /></View>
      ) : opportunities.length === 0 ? (
        <View style={s.emptySmall}>
          <Text style={[s.emptyText, { color: colors.mutedForeground }]}>
            Nenhuma oportunidade identificada ainda.
          </Text>
        </View>
      ) : (
        <View style={{ paddingHorizontal: 16, gap: 8, marginBottom: 8 }}>
          {opportunities.slice(0, 6).map((opp) => (
            <View key={opp.id} style={[s.oppCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[s.oppTitle, { color: colors.foreground }]} numberOfLines={2}>
                  {opp.title}
                </Text>
                {opp.description && (
                  <Text style={[s.oppDesc, { color: colors.mutedForeground }]} numberOfLines={2}>
                    {opp.description}
                  </Text>
                )}
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 }}>
                  <View style={[s.badge, { backgroundColor: colors.amberSoft }]}>
                    <Text style={[s.badgeText, { color: colors.amber }]}>{opp.type}</Text>
                  </View>
                  {opp.score && (
                    <View style={[s.badge, { backgroundColor: colors.emeraldSoft }]}>
                      <Text style={[s.badgeText, { color: colors.emerald }]}>Score {opp.score}</Text>
                    </View>
                  )}
                </View>
              </View>
              <TouchableOpacity onPress={() => handleDeleteOpp(opp.id)} style={s.deleteBtn}>
                <Feather name="trash-2" size={14} color={colors.mutedForeground} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}

      <View style={s.sectionHeader}>
        <Feather name="refresh-cw" size={14} color={colors.sky} />
        <Text style={[s.sectionTitle, { color: colors.foreground }]}>Permutas</Text>
        <View style={[s.count, { backgroundColor: colors.skySoft }]}>
          <Text style={[s.countText, { color: colors.sky }]}>{swaps.length}</Text>
        </View>
      </View>

      {swapsLoading ? (
        <View style={s.miniLoader}><ActivityIndicator size="small" color={colors.primary} /></View>
      ) : swaps.length === 0 ? (
        <View style={s.emptySmall}>
          <Text style={[s.emptyText, { color: colors.mutedForeground }]}>
            Nenhuma permuta cadastrada.
          </Text>
        </View>
      ) : (
        <View style={{ paddingHorizontal: 16, gap: 8, marginBottom: 8 }}>
          {swaps.slice(0, 4).map((swap) => (
            <View key={swap.id} style={[s.oppCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={{ flex: 1 }}>
                <Text style={[s.oppTitle, { color: colors.foreground }]} numberOfLines={1}>{swap.title}</Text>
                <Text style={[s.oppDesc, { color: colors.mutedForeground }]} numberOfLines={1}>
                  {swap.city} · Aceita: {swap.accepts}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6, marginTop: 6 }}>
                  <View style={[s.badge, { backgroundColor: colors.skySoft }]}>
                    <Text style={[s.badgeText, { color: colors.sky }]}>{swap.type}</Text>
                  </View>
                  <Text style={[s.swapValue, { color: colors.primary }]}>
                    {fmtCompact(swap.value)}
                  </Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}

      <View style={s.sectionHeader}>
        <Feather name="user-check" size={14} color={colors.mutedForeground} />
        <Text style={[s.sectionTitle, { color: colors.foreground }]}>Proprietários</Text>
        <View style={[s.count, { backgroundColor: colors.muted }]}>
          <Text style={[s.countText, { color: colors.mutedForeground }]}>{owners.length}</Text>
        </View>
      </View>

      <View style={{ paddingHorizontal: 16, gap: 8, marginBottom: 16 }}>
        {owners.length === 0 ? (
          <View style={s.emptySmall}>
            <Text style={[s.emptyText, { color: colors.mutedForeground }]}>
              Nenhum proprietário cadastrado.
            </Text>
          </View>
        ) : (
          owners.slice(0, 5).map((owner) => (
            <View key={owner.id} style={[s.ownerRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={[s.ownerAvatar, { backgroundColor: colors.muted }]}>
                <Text style={[s.ownerAvatarText, { color: colors.mutedForeground }]}>
                  {owner.name.charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[s.ownerName, { color: colors.foreground }]} numberOfLines={1}>{owner.name}</Text>
                <Text style={[s.ownerMeta, { color: colors.mutedForeground }]}>
                  {[owner.city, owner.state].filter(Boolean).join(", ")} · {owner.propertyCount} imóv.
                </Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

function ss(colors: any) {
  return StyleSheet.create({
    header: {
      paddingHorizontal: 20,
      paddingBottom: 14,
    },
    title: { fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground },
    profileCard: {
      flexDirection: "row",
      alignItems: "center",
      marginHorizontal: 16,
      marginBottom: 20,
      padding: 14,
      borderRadius: 14,
      borderWidth: 1,
      gap: 12,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { fontSize: 18, fontFamily: "Inter_700Bold" },
    userName: { fontSize: 15, fontFamily: "Inter_600SemiBold" },
    userEmail: { fontSize: 12, fontFamily: "Inter_400Regular", marginTop: 1 },
    signOutBtn: {
      width: 36,
      height: 36,
      borderRadius: 9,
      borderWidth: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 20,
      marginBottom: 10,
      gap: 8,
    },
    sectionTitle: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
    count: { borderRadius: 10, paddingHorizontal: 7, paddingVertical: 2 },
    countText: { fontSize: 11, fontFamily: "Inter_700Bold" },
    miniLoader: { paddingVertical: 16, alignItems: "center" },
    emptySmall: {
      marginHorizontal: 16,
      paddingVertical: 12,
      marginBottom: 8,
    },
    emptyText: { fontSize: 13, fontFamily: "Inter_400Regular" },
    oppCard: {
      borderRadius: 12,
      borderWidth: 1,
      padding: 12,
      flexDirection: "row",
      gap: 10,
    },
    oppTitle: { fontSize: 13, fontFamily: "Inter_600SemiBold", marginBottom: 2 },
    oppDesc: { fontSize: 12, fontFamily: "Inter_400Regular", lineHeight: 16 },
    badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
    badgeText: { fontSize: 10, fontFamily: "Inter_500Medium" },
    swapValue: { fontSize: 12, fontFamily: "Inter_700Bold" },
    deleteBtn: {
      width: 28,
      height: 28,
      alignItems: "center",
      justifyContent: "center",
    },
    ownerRow: {
      flexDirection: "row",
      alignItems: "center",
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      gap: 10,
    },
    ownerAvatar: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
    },
    ownerAvatarText: { fontSize: 15, fontFamily: "Inter_700Bold" },
    ownerName: { fontSize: 13, fontFamily: "Inter_600SemiBold" },
    ownerMeta: { fontSize: 11, fontFamily: "Inter_400Regular" },
  });
}
