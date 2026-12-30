import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, Text, View, type AlertButton } from 'react-native';
import { colors, radius } from '../theme';

type AlertState = {
  title: string;
  message?: string;
  buttons: AlertButton[];
};

let showCustomAlert: ((title: string, message?: string, buttons?: AlertButton[]) => void) | null = null;

function customAlert(title: string, message?: string, buttons?: AlertButton[]) {
  showCustomAlert?.(title, message, buttons);
}

export default function CustomAlertHost() {
  const [state, setState] = useState<AlertState | null>(null);

  useEffect(() => {
    showCustomAlert = (title, message, buttons) => {
      setState({ title, message, buttons: buttons?.length ? buttons : [{ text: 'OK' }] });
    };
    const alertObject = Alert as unknown as { alert: typeof Alert.alert };
    const originalAlert = alertObject.alert;
    alertObject.alert = customAlert;
    return () => {
      showCustomAlert = null;
      alertObject.alert = originalAlert;
    };
  }, []);

  const close = () => setState(null);
  const press = (button: AlertButton) => {
    close();
    button.onPress?.();
  };

  return (
    <Modal visible={!!state} transparent statusBarTranslucent animationType="fade" onRequestClose={close}>
      <View style={{ flex: 1, backgroundColor: 'rgba(57,53,66,.42)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: 24, width: '100%', maxWidth: 380, padding: 24 }}>
          <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800', textAlign: 'center' }}>{state?.title}</Text>
          {state?.message ? <Text style={{ color: colors.textSecondary, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10 }}>{state.message}</Text> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 22 }}>
            {state?.buttons.map((button, index) => (
              <Pressable key={`${button.text ?? 'button'}-${index}`} onPress={() => press(button)} style={{
                flexGrow: 1,
                minWidth: 110,
                paddingVertical: 13,
                paddingHorizontal: 16,
                borderRadius: radius.pill,
                alignItems: 'center',
                backgroundColor: button.style === 'destructive' ? '#F5D0D0' : button.style === 'cancel' ? '#EEEAF2' : '#9B83D9',
              }}>
                <Text style={{ color: button.style === 'destructive' ? '#A34444' : button.style === 'cancel' ? colors.text : '#FFFFFF', fontWeight: '800' }}>{button.text ?? 'OK'}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
}
