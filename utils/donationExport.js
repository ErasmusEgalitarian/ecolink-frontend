import { Platform, Share } from "react-native";

import {
  getDonationLocationLabel,
  getDonationMaterialLabelKey,
} from "./donationDisplay";

const escapeCsvValue = (value) => {
  const text = String(value ?? "");
  return /[";\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

const formatDate = (dateInput, locale) => {
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleString(locale === "en" ? "en-US" : "pt-BR");
};

/**
 * Gera o CSV (separador ";" para abrir direto no Excel em pt-BR) do histórico.
 */
export const buildDonationHistoryCsv = (donations = [], t, locale = "pt") => {
  const header = [
    t("MyDonations.exportColumns.date"),
    t("MyDonations.exportColumns.material"),
    t("MyDonations.exportColumns.quantity"),
    t("MyDonations.exportColumns.location"),
  ];

  const rows = donations.map((donation) => [
    formatDate(donation.donationDate || donation.createdAt, locale),
    t(getDonationMaterialLabelKey(donation.materialType)),
    Number(donation.qtdMaterial) || 0,
    getDonationLocationLabel(donation, t),
  ]);

  return [header, ...rows]
    .map((row) => row.map(escapeCsvValue).join(";"))
    .join("\r\n");
};

/**
 * Web: baixa um arquivo .csv. Mobile: abre a folha de compartilhamento nativa.
 */
export const exportDonationHistory = async (donations, t, locale) => {
  const csv = buildDonationHistoryCsv(donations, t, locale);
  const fileName = `ecolink-doacoes-${new Date().toISOString().slice(0, 10)}.csv`;

  if (Platform.OS === "web" && typeof document !== "undefined") {
    // BOM para o Excel reconhecer UTF-8 (acentos)
    const blob = new Blob(["﻿", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    return;
  }

  await Share.share({ title: fileName, message: csv });
};
