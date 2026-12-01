import React, { useMemo } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { ms } from 'react-native-size-matters';
import FastImage from '../../../components/common/FastImage';
import { resolveImageUrl } from '../../../hooks/useDiscovery';
import { BouncyPressable } from './BouncyPressable';
import { styles } from './styles';

// One "Recently verified" place: photo, category, rating, name, area and the Verified / Pet Friendly
// pills. The Home screen shows one on a phone and two side by side on a tablet (twoUp).
export const RecentlyVerifiedCard = ({
  listing,
  isDarkMode,
  navigation,
  animation,
  twoUp = false,
}) => {
  const { imageUri, title, location, category, rating } = useMemo(
    () => ({
      imageUri: resolveImageUrl(listing.main_image_url),
      title: listing.name,
      location:
        [listing.local_area || listing.famous_area, listing.city].filter(Boolean).join(' • ') ||
        listing.city,
      category: listing.category || listing.specific_type,
      rating: listing.google_rating || listing.user_average_rating,
    }),
    [listing],
  );

  return (
    <Animated.View
      testID={`recent-card-${listing.id}`}
      style={[
        twoUp && styles.recentWrapTwoUp,
        {
          opacity: animation.opacity,
          transform: [{ scale: animation.scale }],
        },
      ]}>
      <BouncyPressable
        style={[
          styles.recentCompactCard,
          isDarkMode && styles.recentCompactCardDark,
          twoUp && styles.recentCardTwoUp,
        ]}
        activeScale={0.965}
        onPress={() => {
          navigation?.navigate?.('ListingDetailScreen', { slug: listing.slug });
        }}>
        <View style={styles.recentImgContainer}>
          <FastImage
            source={{
              uri: imageUri,
            }}
            style={StyleSheet.absoluteFillObject}
            resizeMode={FastImage.resizeMode.cover}
          />
        </View>

        <View style={[styles.recentInfoContainer, twoUp && styles.recentInfoTwoUp]}>
          <View style={styles.recentTopRow}>
            {category ? (
              <View
                style={[styles.recentCategoryPill, isDarkMode && styles.recentCategoryPillDark]}>
                <Ionicons name="sparkles" size={ms(10)} color="#7B2CFF" />
                <Text
                  style={[styles.recentCategoryText, isDarkMode && styles.recentCategoryTextDark]}>
                  {category}
                </Text>
              </View>
            ) : null}
            {rating ? (
              <View style={[styles.recentRatingBadge, isDarkMode && styles.recentRatingBadgeDark]}>
                <Ionicons name="star" size={ms(9)} color={isDarkMode ? '#F59E0B' : '#D97706'} />
                <Text style={[styles.recentRatingText, isDarkMode && styles.recentRatingTextDark]}>
                  {rating}
                </Text>
              </View>
            ) : null}
          </View>

          <Text
            style={[styles.recentTitle, isDarkMode && styles.recentTitleDark]}
            // A half-width tablet card has less room per line, so the name gets a third line
            numberOfLines={twoUp ? 3 : 2}
            ellipsizeMode="tail">
            {title}
          </Text>

          {location ? (
            <View style={styles.recentLocationRow}>
              <Ionicons name="location-outline" size={ms(15)} color="#8E8E93" />
              <Text
                style={[styles.recentLocationText, isDarkMode && styles.recentLocationTextDark]}
                // ...and a long area gets a second line, instead of being cut after a few words
                numberOfLines={twoUp ? 2 : 1}>
                {location}
              </Text>
            </View>
          ) : null}

          <View style={[styles.recentAmenitiesRow, twoUp && styles.recentAmenitiesTwoUp]}>
            <View
              style={[styles.amenityVerifiedPill, isDarkMode && styles.amenityVerifiedPillDark]}>
              <Ionicons name="checkmark-circle" size={ms(10)} color="#059669" />
              <Text
                style={[styles.amenityVerifiedText, isDarkMode && styles.amenityVerifiedTextDark]}>
                Verified
              </Text>
            </View>
            <View style={[styles.amenityPetPill, isDarkMode && styles.amenityPetPillDark]}>
              <Ionicons name="paw" size={ms(9)} color="#7C3AED" />
              <Text style={styles.amenityPetText}>Pet Friendly</Text>
            </View>
          </View>
        </View>
      </BouncyPressable>
    </Animated.View>
  );
};
