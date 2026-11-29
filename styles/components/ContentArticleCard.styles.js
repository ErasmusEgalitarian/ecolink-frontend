import { StyleSheet } from "react-native";

export const TITLE_LINES = 2;
const TITLE_LINE_HEIGHT = 22;
export const EXCERPT_LINE_HEIGHT = 20;

export const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FDFEFF",
    borderRadius: 12,
    overflow: "hidden",
    shadowColor: "#28363E",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 3,
  },
  cover: {
    width: "100%",
    height: 140,
    backgroundColor: "#E2F3EC",
  },
  coverPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    padding: 16,
    gap: 8,
  },
  category: {
    flexShrink: 1,
    minHeight: 16,
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 12,
    lineHeight: 16,
    color: "#29A66C",
    textTransform: "uppercase",
  },
  title: {
    fontFamily: "Montserrat_700Bold",
    fontSize: 16,
    lineHeight: TITLE_LINE_HEIGHT,
    // Altura fixa de 2 linhas: títulos curtos e longos ocupam o mesmo espaço
    height: TITLE_LINE_HEIGHT * TITLE_LINES,
    color: "#1A7048",
  },
  excerpt: {
    fontFamily: "Montserrat_400Regular",
    fontSize: 14,
    lineHeight: EXCERPT_LINE_HEIGHT,
    overflow: "hidden",
    color: "#4E6879",
  },
  metaRow: {
    minHeight: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  statusBadge: {
    backgroundColor: "#FFF4E5",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusBadgeText: {
    fontFamily: "Montserrat_600SemiBold",
    fontSize: 10,
    lineHeight: 12,
    color: "#CE8A0B",
    textTransform: "uppercase",
  },
  featuredCard: {
    width: 260,
  },
});
