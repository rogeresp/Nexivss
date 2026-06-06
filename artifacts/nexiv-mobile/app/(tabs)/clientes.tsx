import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Platform,
  Linking,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useGetClients } from "@workspace/api-client-react";
import { Feather } from "@expo/vector-icons";

export default function ClientesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";
  const [search, setSearch] = useState("");

  const { data: clients = [], isLoading, refetch, isRefetching } = useGetClients();

  const filtered = clients.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.city?.toLowerCase().includes(q) ||
      c.interest?.toLowerCase().includes(q)
    );
  });

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;
  const s = ss(colors);

  const tempLabel: Record<string, string> = {
    quente: "Quente",
    morno: "Morno",
    frio: "Frio",
  };
  const tempStyle = (t: string) => {
    if (t === "quente") return { bg: colors.roseSoft, text: colors.rose };
    if (t === "morno") return { bg: colors.amberSoft, text: colors.amber };
    return { bg: colors.muted, text: colors.mutedForeground };
  };

  return (
    <View style={[s.container, { backgroundColor: colors.background }]}>
      <View style={[s.header, { paddingTop: topPad + 16 }]}>
        <Text style={s.title}>Clientes</Text>
        <View style={[s.countBadge, { backgroundColor: colors.muted }]}>
          <Text style={[s.countText, { color: colors.mutedForeground }]}>
            {filtered.length}
          </Text>
        </View>
      </View>

      <View style={[s.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Feather name="search" size={15} color={colors.mutedForeground} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar clientes…"
          placeholderTextColor={colors.mutedForeground}
          style={[s.searchInput, { color: colors.foreground }]}
          clearButtonMode="while-editing"
        />
        {search.length > 0 && Platform.OS !== "ios" && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Feather name="x" size={14} color={colors.mutedForeground} />
          </TouchableOpacity>
        )}
      </View>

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
            paddingTop: 4,
            gap: 8,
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
              <Feather name="users" size={36} color={colors.mutedForeground} />
              <Text style={s.emptyTitle}>
                {search ? "Sem resultados" : "Nenhum cliente"}
              </Text>
              <Text style={s.emptyText}>
                {search
                  ? "Tente uma busca diferente."
                  : "Adicione clientes no portal web."}
              </Text>
            </View>
          }
          renderItem={({ item }) => {
            const tc = tempStyle(item.temperature);
            return (
              <View style={[s.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={s.cardMain}>
                  <View style={[s.avatar, { backgroundColor: colors.emeraldSoft }]}>
                    <Text style={[s.avatarText, { color: colors.emerald }]}>
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 2 }}>
                      <Text style={[s.name, { color: colors.foreground }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View style={[s.tempBadge, { backgroundColor: tc.bg }]}>
                        <Text style={[s.tempText, { color: tc.text }]}>
                          {tempLabel[item.temperature] ?? item.temperature}
                        </Text>
                      </View>
                    </View>
                    <Text style={[s.meta, { color: colors.mutedForeground }]} numberOfLines={1}>
                      {[item.city, item.state].filter(Boolean).join(", ") || item.status}
                    </Text>
                    {item.interest && (
                      <Text style={[s.interest, { color: colors.mutedForeground }]} numberOfLines={1}>
                        {item.interest}
                      </Text>
                    )}
                  </View>
                  <View style={s.actions}>
                    {item.phone && (
                      <TouchableOpacity
                        onPress={() => Linking.openURL(`tel:${item.phone}`)}
                        style={[s.actionBtn, { backgroundColor: colors.emeraldSoft }]}
                      >
                        <Feather name="phone" size={14} color={colors.emerald} />
                      </TouchableOpacity>
                    )}
                    {item.email && (
                      <TouchableOpacity
                        onPress={() => Linking.openURL(`mailto:${item.email}`)}
                        style={[s.actionBtn, { backgroundColor: colors.muted }]}
                      >
                        <Feather name="mail" size={14} color={colors.mutedForeground} />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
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
      paddingBottom: 10,
      gap: 10,
    },
    title: { fontSize: 24, fontFamily: "Inter_700Bold", color: colors.foreground },
    countBadge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 },
    countText: { fontSize: 12, fontFamily: "Inter_600SemiBold" },
    searchContainer: {
      flexDirection: "row",
      alignItems: "center",
      marginHorizontal: 16,
      marginBottom: 10,
      paddingHorizontal: 12,
      paddingVertical: 9,
      borderRadius: 12,
      borderWidth: 1,
      gap: 8,
    },
    searchInput: {
      flex: 1,
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      padding: 0,
    },
    loading: { flex: 1, alignItems: "center", justifyContent: "center" },
    card: {
      borderRadius: 14,
      borderWidth: 1,
      padding: 12,
    },
    cardMain: { flexDirection: "row", alignItems: "center", gap: 12 },
    avatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { fontSize: 16, fontFamily: "Inter_700Bold" },
    name: { fontSize: 14, fontFamily: "Inter_600SemiBold" },
    meta: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
    interest: { fontSize: 11, fontFamily: "Inter_400Regular", marginTop: 1 },
    tempBadge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5 },
    tempText: { fontSize: 9, fontFamily: "Inter_600SemiBold", textTransform: "uppercase" },
    actions: { flexDirection: "row", gap: 6 },
    actionBtn: {
      width: 32,
      height: 32,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
    },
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
