import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AppText from '../../components/AppText';
import SubScreenHeader from '../../components/view/SubScreenHeader';
import { useThemedStyles } from '../../theme/useThemedStyles';
import { useTheme } from '../../theme/ThemeContext';
import { getInsuranceCompanies } from '../../config/insuranceCompanies';

const InsuranceCompaniesScreen = () => {
  const styles = useThemedStyles(createStyles);
  const { colors } = useTheme();
  const navigation = useNavigation();
  const companies = getInsuranceCompanies();

  const openCompany = company => {
    if (!company?.screen) return;
    navigation.navigate(company.screen, {
      companyId: company.id,
      companyName: company.name,
    });
  };

  return (
    <View style={styles.container}>
      <SubScreenHeader title="Pet Insurance" onBack={() => navigation.goBack()} />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <AppText style={styles.hint}>Choose an insurance partner</AppText>

        {companies.map(company => (
          <TouchableOpacity
            key={company.id}
            activeOpacity={0.85}
            style={styles.card}
            onPress={() => openCompany(company)}>
            <View style={styles.logoWrap}>
              {company.logo ? (
                <Image source={company.logo} style={styles.logo} resizeMode="contain" />
              ) : (
                <View style={[styles.logo, styles.logoPlaceholder]}>
                  <AppText style={styles.logoInitial}>
                    {(company.name || '?').charAt(0).toUpperCase()}
                  </AppText>
                </View>
              )}
            </View>

            <View style={styles.info}>
              <AppText style={styles.name}>{company.name}</AppText>
              {company.subtitle ? (
                <AppText style={styles.subtitle} numberOfLines={2}>
                  {company.subtitle}
                </AppText>
              ) : null}
            </View>

            <AppText style={[styles.chevron, { color: colors.secondaryText }]}>›</AppText>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

const createStyles = colors =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.homeBody,
    },
    scroll: {
      flex: 1,
    },
    content: {
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 24,
    },
    hint: {
      fontSize: 14,
      color: colors.secondaryText,
      marginBottom: 14,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.white,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 14,
      paddingHorizontal: 14,
      marginBottom: 12,
      gap: 12,
    },
    logoWrap: {
      width: 56,
      height: 56,
      borderRadius: 12,
      backgroundColor: colors.homeBody,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    logo: {
      width: 44,
      height: 44,
    },
    logoPlaceholder: {
      backgroundColor: colors.primary,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    logoInitial: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.white,
    },
    info: {
      flex: 1,
      minWidth: 0,
    },
    name: {
      fontSize: 16,
      fontWeight: '700',
      color: colors.primaryText,
      marginBottom: 4,
    },
    subtitle: {
      fontSize: 13,
      lineHeight: 18,
      color: colors.secondaryText,
    },
    chevron: {
      fontSize: 28,
      fontWeight: '300',
      marginTop: -2,
    },
  });

export default InsuranceCompaniesScreen;
