import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { useSignIn, useSignUp } from "@clerk/expo";
import { Feather } from "@expo/vector-icons";

type Mode = "signin" | "signup";

export default function SignInScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const isWeb = Platform.OS === "web";

  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp();

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [secureText, setSecureText] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");

  const topPad = isWeb ? 67 : insets.top;
  const bottomPad = isWeb ? 34 : insets.bottom;
  const s = st(colors);

  const handleSignIn = async () => {
    if (!signInLoaded || !email || !password) return;
    setLoading(true);
    setError("");
    try {
      const result = await signIn!.create({ identifier: email, password });
      if (result.status === "complete") {
        await setSignInActive!({ session: result.createdSessionId });
      } else {
        setError("Autenticação incompleta. Tente novamente.");
      }
    } catch (err: any) {
      const msg = err?.errors?.[0]?.longMessage || err?.errors?.[0]?.message;
      setError(msg ?? "Erro ao fazer login. Verifique suas credenciais.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!signUpLoaded || !email || !password) return;
    setLoading(true);
    setError("");
    try {
      await signUp!.create({
        emailAddress: email,
        password,
        ...(name ? { firstName: name.split(" ")[0], lastName: name.split(" ").slice(1).join(" ") } : {}),
      });
      await signUp!.prepareEmailAddressVerification({ strategy: "email_code" });
      setPendingVerification(true);
    } catch (err: any) {
      const msg = err?.errors?.[0]?.longMessage || err?.errors?.[0]?.message;
      setError(msg ?? "Erro ao criar conta. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!signUpLoaded || !code) return;
    setLoading(true);
    setError("");
    try {
      const result = await signUp!.attemptEmailAddressVerification({ code });
      if (result.status === "complete") {
        await setSignUpActive!({ session: result.createdSessionId });
      } else {
        setError("Código inválido. Tente novamente.");
      }
    } catch (err: any) {
      const msg = err?.errors?.[0]?.longMessage || err?.errors?.[0]?.message;
      setError(msg ?? "Código inválido.");
    } finally {
      setLoading(false);
    }
  };

  if (pendingVerification) {
    return (
      <View style={[s.container, { paddingTop: topPad, paddingBottom: bottomPad, backgroundColor: colors.background }]}>
        <View style={s.inner}>
          <View style={[s.logoBox, { backgroundColor: colors.emeraldSoft }]}>
            <Text style={[s.logoLetter, { color: colors.emerald }]}>N</Text>
          </View>
          <Text style={s.title}>Verifique seu e-mail</Text>
          <Text style={[s.subtitle, { color: colors.mutedForeground }]}>
            Enviamos um código de 6 dígitos para {email}
          </Text>

          {error ? (
            <View style={[s.errorBox, { backgroundColor: colors.roseSoft }]}>
              <Text style={[s.errorText, { color: colors.rose }]}>{error}</Text>
            </View>
          ) : null}

          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder="Código de verificação"
            placeholderTextColor={colors.mutedForeground}
            style={[s.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]}
            keyboardType="number-pad"
            maxLength={6}
          />

          <TouchableOpacity
            onPress={handleVerify}
            disabled={loading || !code}
            style={[s.submitBtn, { backgroundColor: colors.primary, opacity: loading || !code ? 0.6 : 1 }]}
          >
            {loading ? (
              <ActivityIndicator size="small" color={colors.primaryForeground} />
            ) : (
              <Text style={[s.submitText, { color: colors.primaryForeground }]}>Verificar</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[s.container, { paddingTop: topPad + 40, paddingBottom: bottomPad + 20 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={s.inner}>
          <View style={[s.logoBox, { backgroundColor: colors.emeraldSoft }]}>
            <Text style={[s.logoLetter, { color: colors.emerald }]}>N</Text>
          </View>

          <Text style={[s.brand, { color: colors.foreground }]}>NEXIV</Text>
          <Text style={[s.subtitle, { color: colors.mutedForeground }]}>
            {mode === "signin"
              ? "Acesse sua inteligência imobiliária"
              : "Crie sua conta NEXIV"}
          </Text>

          {error ? (
            <View style={[s.errorBox, { backgroundColor: colors.roseSoft }]}>
              <Feather name="alert-circle" size={13} color={colors.rose} />
              <Text style={[s.errorText, { color: colors.rose }]}>{error}</Text>
            </View>
          ) : null}

          {mode === "signup" && (
            <View style={s.inputWrapper}>
              <Text style={[s.label, { color: colors.mutedForeground }]}>Nome completo</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="João Silva"
                placeholderTextColor={colors.mutedForeground}
                style={[s.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]}
                autoCapitalize="words"
              />
            </View>
          )}

          <View style={s.inputWrapper}>
            <Text style={[s.label, { color: colors.mutedForeground }]}>E-mail</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="voce@email.com"
              placeholderTextColor={colors.mutedForeground}
              style={[s.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
          </View>

          <View style={s.inputWrapper}>
            <Text style={[s.label, { color: colors.mutedForeground }]}>Senha</Text>
            <View style={[s.passwordContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor={colors.mutedForeground}
                style={[s.passwordInput, { color: colors.foreground }]}
                secureTextEntry={secureText}
                autoComplete={mode === "signup" ? "new-password" : "password"}
              />
              <TouchableOpacity onPress={() => setSecureText(!secureText)} style={s.eyeBtn}>
                <Feather
                  name={secureText ? "eye-off" : "eye"}
                  size={16}
                  color={colors.mutedForeground}
                />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity
            onPress={mode === "signin" ? handleSignIn : handleSignUp}
            disabled={loading || !email || !password}
            style={[s.submitBtn, { backgroundColor: colors.primary, opacity: loading || !email || !password ? 0.6 : 1 }]}
          >
            {loading ? (
              <ActivityIndicator size="small" color={colors.primaryForeground} />
            ) : (
              <Text style={[s.submitText, { color: colors.primaryForeground }]}>
                {mode === "signin" ? "Entrar" : "Criar conta"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); }}
            style={s.switchBtn}
          >
            <Text style={[s.switchText, { color: colors.mutedForeground }]}>
              {mode === "signin" ? "Não tem conta? " : "Já tem conta? "}
              <Text style={{ color: colors.primary, fontFamily: "Inter_600SemiBold" }}>
                {mode === "signin" ? "Criar conta" : "Entrar"}
              </Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function st(colors: any) {
  return StyleSheet.create({
    container: {
      flexGrow: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    inner: {
      width: "100%",
      maxWidth: 380,
      paddingHorizontal: 28,
      alignItems: "center",
    },
    logoBox: {
      width: 64,
      height: 64,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 14,
    },
    logoLetter: {
      fontSize: 32,
      fontFamily: "Inter_700Bold",
    },
    brand: {
      fontSize: 28,
      fontFamily: "Inter_700Bold",
      letterSpacing: 2,
      marginBottom: 6,
    },
    title: {
      fontSize: 20,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 6,
      textAlign: "center",
    },
    subtitle: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      textAlign: "center",
      marginBottom: 28,
    },
    errorBox: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      padding: 12,
      borderRadius: 10,
      marginBottom: 14,
      gap: 8,
    },
    errorText: {
      fontSize: 13,
      fontFamily: "Inter_500Medium",
      flex: 1,
    },
    inputWrapper: { width: "100%", marginBottom: 14 },
    label: {
      fontSize: 11,
      fontFamily: "Inter_500Medium",
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 6,
    },
    input: {
      width: "100%",
      height: 48,
      borderWidth: 1,
      borderRadius: 12,
      paddingHorizontal: 14,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
    },
    passwordContainer: {
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderRadius: 12,
      paddingRight: 14,
    },
    passwordInput: {
      flex: 1,
      height: 48,
      paddingHorizontal: 14,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
    },
    eyeBtn: { padding: 4 },
    submitBtn: {
      width: "100%",
      height: 50,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 4,
      marginBottom: 16,
    },
    submitText: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
    },
    switchBtn: { paddingVertical: 8 },
    switchText: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
    },
  });
}
