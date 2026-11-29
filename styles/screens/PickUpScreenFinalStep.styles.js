import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  ecopointLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1A7048",
    marginBottom: 16,
  },
  materialsSummary: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 8,
  },
  quantityHint: {
    fontSize: 14,
    color: "#4E6879",
    marginBottom: 12,
  },
  materialsList: {
    gap: 12,
    marginTop: 8,
  },
  materialRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  quantityField: {
    alignItems: "flex-end",
    flexShrink: 1,
  },
  quantityInputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#B5E8D0",
    borderRadius: 12,
    paddingHorizontal: 12,
    minWidth: 120,
  },
  quantityInputWrapperError: {
    borderColor: "#E63946",
  },
  quantityInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 10,
    color: "#141B1F",
    textAlign: "right",
  },
  quantityUnit: {
    marginLeft: 6,
    fontSize: 15,
    fontWeight: "600",
    color: "#1A7048",
  },
  quantityError: {
    marginTop: 4,
    fontSize: 12,
    color: "#E63946",
    textAlign: "right",
  },
  materialChip: {
    backgroundColor: "#E8F8F0",
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  materialChipText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1A7048",
  },
  loadingContainer: {
    alignItems: "center",
    marginTop: 32,
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: "#5A5A5A",
  },
});
