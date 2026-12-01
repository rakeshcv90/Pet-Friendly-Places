import React, { useCallback, useMemo, useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { s, ms } from 'react-native-size-matters';
import FastImage from '../../../components/common/FastImage';
import { useSavePlace } from '../../../hooks/useUser';
import { resolveImageUrl } from '../../../hooks/useDiscovery';
import { BouncyPressable } from './BouncyPressable';
import { styles } from './styles';

// One "Tails Verified" place: photo, badge, heart, name, rating, location and highlight. The Home
// screen shows one on a phone and two side by side on a tablet (twoUp). Each card owns its heart, so
// saving one place never affects the other.
export const TailsVerifiedCard = ({
  listing,
  isDarkMode,
  navigation,
  animation,
  twoUp = false,
}) => {
  const heartBurstAnim = useRef(new Animated.Value(1)).current;

  // The heart saves this place to the account (POST / DELETE /accounts/me/saved/{id})
  const { saved: isFavorite, toggle: toggleSaved } = useSavePlace(listing?.id, listing);
  const handleToggleFavorite = useCallback(() => {
    if (!toggleSaved()) {
      return;
    }
    heartBurstAnim.setValue(0.6);
    Animated.spring(heartBurstAnim, {
      toValue: 1,
      friction: 3,
      tension: 80,
      useNativeDriver: true,
    }).start();
  }, [toggleSaved, heartBurstAnim]);

  const { imageUri, title, location, highlight, rating } = useMemo(
    () => ({
      imageUri: resolveImageUrl(listing.main_image_url),
      title: listing.name,
      location: [listing.city, listing.state].filter(Boolean).join(', '),
      highlight: listing.excerpt_highlight || listing.specific_type,
      rating: listing.google_rating || listing.user_average_rating,
    }),
    [listing],
  );

  return (
    <Animated.View
      style={[
        styles.tailsVerifiedCard,
        twoUp && styles.tailsCardTwoUp,
        isDarkMode && styles.tailsVerifiedCardDark,
        {
          opacity: animation.opacity,
          transform: [{ scale: animation.scale }],
        },
      ]}>
      <BouncyPressable
        style={styles.fullWidth}
        activeScale={0.975}
        onPress={() => {
          navigation?.navigate?.('ListingDetailScreen', { slug: listing.slug });
        }}>
        <View style={styles.tailsImageContainer}>
          <Animated.View
            style={[
              StyleSheet.absoluteFillObject,
              { transform: [{ translateY: animation.imageParallax }, { scale: 1.12 }] },
            ]}>
            <FastImage
              source={{
                uri: imageUri,
              }}
              style={StyleSheet.absoluteFillObject}
              resizeMode={FastImage.resizeMode.cover}
            />
          </Animated.View>

          <Animated.View
            style={[styles.tailsBadgeOverlay, { transform: [{ scale: animation.badgeScale }] }]}>
            <LinearGradient
              colors={['#4C1D95', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFillObject}
            />
            <Ionicons name="paw" size={ms(10)} color="#FFFFFF" />
            <Text style={styles.tailsBadgeText}>Tails Verified</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.favoriteBtn,
              isDarkMode && styles.favoriteBtnDark,
              { transform: [{ scale: animation.favoriteBtnScale }] },
            ]}>
            <Pressable style={styles.centerFill} onPress={handleToggleFavorite}>
              <Animated.View style={{ transform: [{ scale: heartBurstAnim }] }}>
                <Ionicons
                  name={isFavorite ? 'heart' : 'heart-outline'}
                  size={ms(16)}
                  color={isFavorite ? '#E11D48' : isDarkMode ? '#FFFFFF' : '#000000'}
                />
              </Animated.View>
            </Pressable>
          </Animated.View>
        </View>

        <View style={[styles.tailsDetails, isDarkMode && styles.tailsDetailsDark]}>
          <View style={styles.tailsTitleRow}>
            <Text
              style={[styles.placeTitle, isDarkMode && styles.placeTitleDark]}
              numberOfLines={1}>
              {title}
            </Text>
            {rating ? (
              <View style={[styles.ratingBadge, isDarkMode && styles.ratingBadgeDark]}>
                <Ionicons name="star" size={ms(10)} color={isDarkMode ? '#F59E0B' : '#D97706'} />
                <Text style={[styles.ratingText, isDarkMode && styles.ratingTextDark]}>
                  {rating}
                </Text>
              </View>
            ) : null}
          </View>

          {location ? (
            <View style={styles.placeLocationRow}>
              <Ionicons name="location-outline" size={ms(12)} color="#8E8E93" />
              <Text style={[styles.placeLocationText, isDarkMode && styles.placeLocationTextDark]}>
                {location}
              </Text>
            </View>
          ) : null}

          <View testID={`tails-bottom-row-${listing.id}`} style={styles.tailsBottomRow}>
            <View testID={`tails-highlight-${listing.id}`} style={styles.tagsGroup}>
              {highlight ? (
                <View style={[styles.tagPill, isDarkMode && styles.tagPillDark]}>
                  <Ionicons
                    name="sparkles"
                    size={ms(10)}
                    color="#7C3AED"
                    style={{ marginRight: s(4) }}
                  />
                  <Text
                    style={[styles.tagText, isDarkMode && styles.tagTextDark]}
                    numberOfLines={1}
                    ellipsizeMode="tail">
                    {highlight}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        </View>
      </BouncyPressable>
    </Animated.View>
  );
};
