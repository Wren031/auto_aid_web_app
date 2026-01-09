import React from "react";
import { View, Text, StyleSheet } from "react-native";
import Svg, { Rect, Line, Text as SvgText } from "react-native-svg";

export default function BarChart({
  title = "Monthly Client Bookings",
  data,
  labels,
  highlightIndex,
}) {
  const width = 340;
  const height = 220;
  const padding = 40;

  const maxValue = Math.max(...data, 1);
  const barWidth = 26;
  const gap = 22;
  const chartHeight = height - padding * 2;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>

      <Svg width={width} height={height}>
        {/* Horizontal grid lines */}
        {[0, 1, 2, 3].map((i) => {
          const y =
            padding + (chartHeight / 3) * i;
          return (
            <Line
              key={i}
              x1={padding}
              y1={y}
              x2={width - padding}
              y2={y}
              stroke="#E5E7EB"
              strokeDasharray="4 4"
            />
          );
        })}

        {/* Bars */}
        {data.map((value, index) => {
          const barHeight =
            (value / maxValue) * chartHeight;

          const x =
            padding + index * (barWidth + gap);

          const y =
            height - padding - barHeight;

          const isHighlight = index === highlightIndex;

          return (
            <React.Fragment key={index}>
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={barHeight}
                rx={8}
                fill={isHighlight ? "#2563eb" : "#93C5FD"}
              />

              {/* Value label */}
              <SvgText
                x={x + barWidth / 2}
                y={y - 8}
                fontSize="10"
                fill="#0F172A"
                textAnchor="middle"
              >
                {value}
              </SvgText>
            </React.Fragment>
          );
        })}
      </Svg>


      <View style={styles.labelsRow}>
        {labels.map((label, index) => (
          <Text
            key={index}
            style={[
              styles.label,
              index === highlightIndex && styles.highlightLabel,
            ]}
          >
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}


const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 5,
    marginTop: 10,
  },

  title: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0F172A",
    marginBottom: 12,
  },

  labelsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 30,
    marginTop: 8,
  },

  label: {
    fontSize: 12,
    color: "#64748B",
  },

  highlightLabel: {
    color: "#2563eb",
    fontWeight: "700",
  },
});
