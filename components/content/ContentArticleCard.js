import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import {
  EXCERPT_LINE_HEIGHT,
  styles,
  TITLE_LINES,
} from "../../styles/components/ContentArticleCard.styles";

const getExcerptLines = (featured) => (featured ? 2 : 3);

const ContentArticleCard = ({
  article,
  categoryLabel,
  onPress,
  featured = false,
  statusLabel,
}) => {
  return (
    <TouchableOpacity
      style={[styles.card, featured && styles.featuredCard]}
      onPress={() => onPress?.(article)}
      activeOpacity={0.85}
      accessibilityRole="button"
    >
      {article.coverUrl ? (
        <Image source={{ uri: article.coverUrl }} style={styles.cover} />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]}>
          <Ionicons name="leaf-outline" size={28} color="#29A66C" />
        </View>
      )}

      <View style={styles.body}>
        <View style={styles.metaRow}>
          <Text style={styles.category} numberOfLines={1}>
            {categoryLabel || ""}
          </Text>
          {statusLabel ? (
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>{statusLabel}</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.title} numberOfLines={TITLE_LINES}>
          {article.title}
        </Text>
        {/* Sempre reserva o espaço do resumo para todos os cards terem a mesma altura */}
        <Text
          style={[
            styles.excerpt,
            { height: EXCERPT_LINE_HEIGHT * getExcerptLines(featured) },
          ]}
          numberOfLines={getExcerptLines(featured)}
        >
          {article.excerpt || ""}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export default ContentArticleCard;
