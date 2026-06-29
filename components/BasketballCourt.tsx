import React from 'react';
import { View, StyleSheet, Dimensions, TouchableOpacity, Text } from 'react-native';
import Svg, { Rect, Circle, Path, G, Line, Text as SvgText } from 'react-native-svg';
import { COURT_SPOTS, CourtSpot } from '../constants/court-spots';

interface BasketballCourtProps {
  mode: 'log' | 'heatmap';
  shotData?: { spotId: string; makes: number; attempts: number }[];
  onShotLogged?: (spotId: string, isMake: boolean) => void;
  showLabels?: boolean;
  selectedSpotId?: string | null;
  onSpotPress?: (spotId: string) => void;
}

export const BasketballCourt: React.FC<BasketballCourtProps> = ({
  mode,
  shotData = [],
  onShotLogged,
  showLabels = true,
  selectedSpotId,
  onSpotPress,
}) => {
  const windowWidth = Dimensions.get('window').width;
  const width = windowWidth - 40;
  const height = width * (47 / 50); // Standard half-court ratio (47ft x 50ft)

  const getHeatmapColor = (makes: number, attempts: number) => {
    if (attempts === 0) return 'rgba(200, 200, 200, 0.5)';
    const percentage = makes / attempts;
    if (percentage >= 0.6) return '#4CAF50'; // Green
    if (percentage >= 0.4) return '#FFC107'; // Yellow
    return '#F44336'; // Red
  };

  const getShotDataForSpot = (spotId: string) => {
    return shotData.find(d => d.spotId === spotId) || { makes: 0, attempts: 0 };
  };

  const renderCourt = () => {
    return (
      <G>
        {/* Boundary - Half Court */}
        <Rect
          x="0"
          y="0"
          width="100"
          height="94"
          fill="#f5f5f5"
          stroke="#333"
          strokeWidth="1"
        />

        {/* Baseline (at y=0) */}
        <Line x1="0" y1="0" x2="100" y2="0" stroke="#333" strokeWidth="1" />
        
        {/* Midcourt line (at y=94) */}
        <Line x1="0" y1="94" x2="100" y2="94" stroke="#333" strokeWidth="1" />

        {/* Key */}
        <Rect x="38" y="0" width="24" height="38" fill="none" stroke="#333" strokeWidth="1" />
        <Path
            d="M 38 38 A 12 12 0 0 1 62 38"
            fill="none"
            stroke="#333"
            strokeWidth="1"
        />
        <Path
            d="M 38 38 A 12 12 0 0 0 62 38"
            fill="none"
            stroke="#333"
            strokeDasharray="2,2"
            strokeWidth="1"
        />
        
        {/* Free throw line */}
        <Line x1="38" y1="38" x2="62" y2="38" stroke="#333" strokeWidth="1" />

        {/* 3 Point Line */}
        <Path
          d="M 5 0 L 5 15 A 45 45 0 0 0 95 15 L 95 0"
          fill="none"
          stroke="#333"
          strokeWidth="1"
        />

        {/* Backboard & Rim */}
        <Line x1="44" y1="4" x2="56" y2="4" stroke="#333" strokeWidth="1" />
        <Circle cx="50" cy="5.5" r="1.5" fill="none" stroke="#333" strokeWidth="1" />
      </G>
    );
  };

  return (
    <View style={styles.container}>
      <Svg
        width={width}
        height={height}
        viewBox="0 0 100 94"
      >
        {renderCourt()}
        
        {/* Render Spots */}
        {COURT_SPOTS.map((spot) => {
            const data = getShotDataForSpot(spot.id);
            const isSelected = selectedSpotId === spot.id;
            
            let fill = "rgba(255, 107, 0, 0.3)"; // Default orange-ish ball marker
            if (mode === 'heatmap') {
                fill = getHeatmapColor(data.makes, data.attempts);
            } else if (isSelected) {
                fill = "#FF6B00";
            }
            
            return (
              <G key={spot.id} onPress={() => onSpotPress?.(spot.id)}>
                <Circle
                  cx={spot.x}
                  cy={spot.y}
                  r="5"
                  fill={fill}
                  stroke="#333"
                  strokeWidth="0.5"
                />
                
                {/* Shot Count Badge */}
                {(mode === 'heatmap' || data.attempts > 0) && (
                    <G>
                        <Circle cx={spot.x + 4} cy={spot.y - 4} r="3" fill="#333" />
                        <SvgText
                            x={spot.x + 4}
                            y={spot.y - 3}
                            fontSize="2.5"
                            textAnchor="middle"
                            fill="#fff"
                            fontWeight="bold"
                        >
                            {data.attempts}
                        </SvgText>
                    </G>
                )}

                {showLabels && (
                   <SvgText
                     x={spot.x}
                     y={spot.y + 8}
                     fontSize="3"
                     textAnchor="middle"
                     fill="#666"
                   >
                     {spot.name}
                   </SvgText>
                )}
              </G>
            );
        })}
      </Svg>

      {mode === 'log' && selectedSpotId && (
          <View style={styles.logControls}>
              <Text style={styles.selectionText}>
                  {COURT_SPOTS.find(s => s.id === selectedSpotId)?.name}
              </Text>
              <View style={styles.buttonRow}>
                  <TouchableOpacity 
                    style={[styles.logButton, styles.missButton]}
                    onPress={() => onShotLogged?.(selectedSpotId, false)}
                  >
                      <Text style={styles.buttonText}>MISS</Text>
                  </TouchableOpacity>
                  <TouchableOpacity 
                    style={[styles.logButton, styles.makeButton]}
                    onPress={() => onShotLogged?.(selectedSpotId, true)}
                  >
                      <Text style={styles.buttonText}>MAKE</Text>
                  </TouchableOpacity>
              </View>
          </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#eee',
  },
  logControls: {
      marginTop: 15,
      width: '100%',
      alignItems: 'center',
  },
  selectionText: {
      fontSize: 16,
      fontWeight: 'bold',
      marginBottom: 10,
      color: '#333',
  },
  buttonRow: {
      flexDirection: 'row',
      gap: 15,
  },
  logButton: {
      paddingHorizontal: 25,
      paddingVertical: 12,
      borderRadius: 8,
      minWidth: 100,
      alignItems: 'center',
  },
  makeButton: {
      backgroundColor: '#4CAF50',
  },
  missButton: {
      backgroundColor: '#F44336',
  },
  buttonText: {
      color: '#fff',
      fontWeight: 'bold',
      fontSize: 14,
  }
});
