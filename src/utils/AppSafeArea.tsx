import React from "react";
import {
  StyleSheet,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView, Edge } from "react-native-safe-area-context";

interface Props {
  children: React.ReactNode;
  backgroundColor?: string;
  scroll?: boolean;
  padding?: number;
  edges?: Edge[];
}

export default function ScreenWrapper({
  children,
  backgroundColor = "#fff",
  scroll = false,
  padding = 16,
  edges = ["top", "bottom"], // default
}: Props) {

  const Content = scroll ? ScrollView : View;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]} edges={edges}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Content
          style={[styles.content, { padding }]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </Content>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },

  container: {
    flex: 1,
  },

  content: {
    flex: 1,
  },
});