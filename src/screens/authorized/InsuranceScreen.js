import React, { useCallback, useMemo, useRef, useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Linking, Platform } from 'react-native';
import { WebView } from 'react-native-webview';
import { useNavigation, useRoute } from '@react-navigation/native';
import AppText from '../../components/AppText';
import SubScreenHeader from '../../components/view/SubScreenHeader';
import { useThemedStyles } from '../../theme/useThemedStyles';
import { useTheme } from '../../theme/ThemeContext';
import {
  getGuavaSureEmbedUrl,
  isGuavaSureConfigured,
  isGuavaSureEmbedUrl,
  isRazorpayPaymentUrl,
} from '../../config/guavasure';

/**
 * Inject GuavasureBridge so the hosted embed can postMessage into RN WebView.
 * (Native SDKs register this channel; RN must polyfill it.)
 */
const BRIDGE_INJECT = `
(function() {
  if (window.GuavasureBridge && window.GuavasureBridge.__rn) return;
  window.GuavasureBridge = {
    __rn: true,
    postMessage: function(data) {
      try {
        var payload = typeof data === 'string' ? data : JSON.stringify(data);
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(payload);
        }
      } catch (e) {}
    }
  };
})();
true;
`;

const InsuranceScreen = () => {
  const styles = useThemedStyles(createStyles);
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const webRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const embedUrl = useMemo(() => getGuavaSureEmbedUrl(), []);
  const canLoad = isGuavaSureConfigured() && Boolean(embedUrl);
  const headerTitle = route.params?.companyName || 'Pet Insurance';

  const openExternal = useCallback(async url => {
    const trimmed = String(url || '').trim();
    if (!trimmed) return;
    try {
      await Linking.openURL(trimmed);
    } catch {
      // ignore
    }
  }, []);

  const handleBridgeMessage = useCallback(
    event => {
      let raw = event?.nativeEvent?.data;
      if (!raw) return;

      let message = raw;
      if (typeof raw === 'string') {
        try {
          message = JSON.parse(raw);
        } catch {
          return;
        }
      }

      const type = message?.type;
      if (!type) return;

      if (type === 'go-back' || type === 'logout') {
        navigation.goBack();
        return;
      }

      if (type === 'open-payment') {
        const paymentUrl = message?.url;
        if (isRazorpayPaymentUrl(paymentUrl)) {
          openExternal(paymentUrl);
        }
      }
    },
    [navigation, openExternal],
  );

  const handleShouldStartLoad = useCallback(
    request => {
      const url = request?.url || '';
      if (!url || url === 'about:blank') return true;

      // Keep GuavaSure hosts inside the WebView.
      if (isGuavaSureEmbedUrl(url)) return true;

      // Main-frame navigations off embed → system browser.
      if (request?.isTopFrame !== false && request?.navigationType !== 'other') {
        openExternal(url);
        return false;
      }

      // Allow subresource / API loads.
      return true;
    },
    [openExternal],
  );

  return (
    <View style={styles.container}>
      <SubScreenHeader title={headerTitle} onBack={() => navigation.goBack()} />

      <View style={styles.webviewWrap}>
        {canLoad ? (
          <WebView
            ref={webRef}
            source={{ uri: embedUrl }}
            style={[styles.webview, loading && styles.webviewHidden]}
            javaScriptEnabled
            domStorageEnabled
            sharedCookiesEnabled
            thirdPartyCookiesEnabled
            setSupportMultipleWindows={false}
            originWhitelist={['https://*', 'http://*']}
            injectedJavaScriptBeforeContentLoaded={BRIDGE_INJECT}
            onMessage={handleBridgeMessage}
            onLoadEnd={() => setLoading(false)}
            onError={() => setLoading(false)}
            onHttpError={() => setLoading(false)}
            onShouldStartLoadWithRequest={handleShouldStartLoad}
            {...(Platform.OS === 'android'
              ? { mixedContentMode: 'always', setBuiltInZoomControls: false }
              : {})}
          />
        ) : (
          <View style={styles.centered}>
            <AppText style={styles.errorText}>Pet Insurance is not configured yet.</AppText>
          </View>
        )}

        {canLoad && loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color={colors.primary} />
            <AppText style={styles.loaderText}>Loading insurance...</AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
};

const createStyles = colors =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.homeBody,
    },
    webviewWrap: {
      flex: 1,
      backgroundColor: colors.homeBody,
    },
    webview: {
      flex: 1,
      backgroundColor: colors.homeBody,
    },
    webviewHidden: {
      opacity: 0,
    },
    loaderWrap: {
      ...StyleSheet.absoluteFillObject,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.homeBody,
      gap: 12,
      zIndex: 2,
      elevation: 2,
    },
    loaderText: {
      fontSize: 14,
      color: colors.secondaryText,
    },
    centered: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    errorText: {
      fontSize: 14,
      color: colors.secondaryText,
      textAlign: 'center',
    },
  });

export default InsuranceScreen;
