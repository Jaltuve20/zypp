import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FormInput, PrimaryButton, SwitchRow } from '../../components';
import {
  colors,
  fontFamilies,
  fontSizes,
  lineHeights,
  radii,
  sizes,
  spacing,
} from '../../theme';
import { URGENT_SURCHARGE, formatSoles, roundCurrency } from '../../utils/pricing';
import { validatePhone } from '../../utils/validation';

interface OrderDetailsModalProps {
  visible: boolean;
  baseOffer: number;
  defaultSenderPhone: string;
  onClose: () => void;
  onConfirm: (details: {
    senderPhone: string;
    receiverPhone: string;
    description: string;
    multiStop: boolean;
    thermalBag: boolean;
    urgent: boolean;
    finalOffer: number;
  }) => void;
}

export function OrderDetailsModal({
  visible,
  baseOffer,
  defaultSenderPhone,
  onClose,
  onConfirm,
}: OrderDetailsModalProps) {
  const insets = useSafeAreaInsets();

  const [senderPhone, setSenderPhone] = useState(defaultSenderPhone);
  const [receiverPhone, setReceiverPhone] = useState('');
  const [description, setDescription] = useState('');
  const [multiStop, setMultiStop] = useState(false);
  const [thermalBag, setThermalBag] = useState(false);
  const [urgent, setUrgent] = useState(false);

  const [errors, setErrors] = useState<{
    senderPhone?: string;
    receiverPhone?: string;
    description?: string;
  }>({});

  useEffect(() => {
    if (visible) {
      setSenderPhone(defaultSenderPhone);
      setErrors({});
    }
  }, [visible, defaultSenderPhone]);

  const urgentSuggested = roundCurrency(baseOffer + URGENT_SURCHARGE);
  const finalOffer = urgent ? urgentSuggested : baseOffer;

  const handleConfirm = () => {
    const nextErrors = {
      senderPhone: validatePhone(senderPhone),
      receiverPhone: validatePhone(receiverPhone),
      description: !description.trim()
        ? 'Cuéntanos qué vamos a enviar.'
        : undefined,
    };

    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) {
      return;
    }

    onConfirm({
      senderPhone,
      receiverPhone,
      description: description.trim(),
      multiStop,
      thermalBag,
      urgent,
      finalOffer,
    });
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <Pressable style={styles.dismissArea} onPress={onClose} />

        <View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom + 12, spacing.cardPadding) },
          ]}
        >
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <View style={styles.headerText}>
              <Text style={styles.title}>Detalles del pedido</Text>
              <Text style={styles.subtitle}>
                El repartidor verá esta información
              </Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button">
              <Ionicons name="close" size={24} color={colors.textSecondary} />
            </Pressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scrollBody}
          >
            <View style={styles.fields}>
              <FormInput
                iconName="call-outline"
                prefixText="+51"
                placeholder="Celular de quien entrega"
                keyboardType="phone-pad"
                maxLength={9}
                value={senderPhone}
                onChangeText={(text) => {
                  setSenderPhone(text.replace(/\D/g, '').slice(0, 9));
                  if (errors.senderPhone) {
                    setErrors((prev) => ({ ...prev, senderPhone: undefined }));
                  }
                }}
                error={errors.senderPhone}
              />

              <FormInput
                iconName="call-outline"
                prefixText="+51"
                placeholder="Celular de quien recibe"
                keyboardType="phone-pad"
                maxLength={9}
                value={receiverPhone}
                onChangeText={(text) => {
                  setReceiverPhone(text.replace(/\D/g, '').slice(0, 9));
                  if (errors.receiverPhone) {
                    setErrors((prev) => ({ ...prev, receiverPhone: undefined }));
                  }
                }}
                error={errors.receiverPhone}
              />

              <FormInput
                iconName="cube-outline"
                placeholder="¿Qué enviamos?"
                value={description}
                onChangeText={(text) => {
                  setDescription(text);
                  if (errors.description) {
                    setErrors((prev) => ({ ...prev, description: undefined }));
                  }
                }}
                error={errors.description}
              />
            </View>

            <View style={styles.switchesCard}>
              <SwitchRow
                label="Varios puntos"
                subtitle="Incluye paradas adicionales en la ruta"
                value={multiStop}
                onValueChange={setMultiStop}
              />
              <View style={styles.divider} />
              <SwitchRow
                label="Mochila térmica"
                subtitle="Ideal para comida o bebidas"
                value={thermalBag}
                onValueChange={setThermalBag}
              />
              <View style={styles.divider} />
              <SwitchRow
                label="Pedido urgente"
                subtitle="Entrega directa y prioritaria"
                value={urgent}
                onValueChange={setUrgent}
              />
            </View>

            {urgent ? (
              <View style={styles.urgentNotice}>
                <Ionicons
                  name="flash"
                  size={20}
                  color={colors.navy}
                  style={styles.urgentIcon}
                />
                <Text style={styles.urgentNoticeText}>
                  Urgente: paga un poco más. Así el repartidor va directo, sin
                  otras paradas, y llega seguro. Sugerido:{' '}
                  {formatSoles(urgentSuggested)} (+ {formatSoles(URGENT_SURCHARGE)})
                </Text>
              </View>
            ) : null}

            <View style={styles.offerSummary}>
              <Text style={styles.offerSummaryLabel}>Oferta final</Text>
              <Text style={styles.offerSummaryValue}>
                {formatSoles(finalOffer)}
              </Text>
            </View>

            <PrimaryButton
              title="Confirmar y buscar repartidor"
              onPress={handleConfirm}
            />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  dismissArea: {
    flex: 1,
    width: '100%',
  },
  sheet: {
    width: '100%',
    maxWidth: sizes.maxAppWidth,
    maxHeight: '88%',
    backgroundColor: colors.white,
    borderTopLeftRadius: radii.card,
    borderTopRightRadius: radii.card,
    paddingHorizontal: spacing.cardPadding,
    paddingTop: spacing.md,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  headerText: {
    flex: 1,
    paddingRight: spacing.md,
  },
  title: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    lineHeight: lineHeights.title,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fontFamilies.regular,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.textSecondary,
    marginTop: 2,
  },
  scrollBody: {
    paddingBottom: spacing.md,
  },
  fields: {
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  switchesCard: {
    backgroundColor: colors.background,
    borderRadius: radii.cardSurface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
    marginBottom: spacing.lg,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  urgentNotice: {
    backgroundColor: colors.warningBackground,
    borderRadius: radii.input,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    marginBottom: spacing.lg,
  },
  urgentIcon: {
    marginTop: 2,
  },
  urgentNoticeText: {
    flex: 1,
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.sm,
    lineHeight: lineHeights.sm,
    color: colors.navy,
  },
  offerSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.background,
    borderRadius: radii.input,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    marginBottom: spacing.lg,
  },
  offerSummaryLabel: {
    fontFamily: fontFamilies.semiBold,
    fontSize: fontSizes.base,
    color: colors.textSecondary,
  },
  offerSummaryValue: {
    fontFamily: fontFamilies.extraBold,
    fontSize: fontSizes.title,
    color: colors.navy,
  },
});
