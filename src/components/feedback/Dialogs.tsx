import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { View } from 'react-native';
import { spacing } from '../../theme';
import { Button } from '../actions/Button';
import { TextLink } from '../actions/TextLink';
import { AmaniText } from '../text/AmaniText';
import { Sheet } from './Sheet';

export interface ConfirmOptions {
  title: string;
  message?: string;
  /** Verbe précis : « Partager », « Quitter ». Jamais « OK ». */
  confirmLabel: string;
  cancelLabel?: string;
}

export interface TellOptions {
  title: string;
  message?: string;
  closeLabel?: string;
}

export interface Dialogs {
  /** Vrai seulement si la personne a choisi l'action. Fermer la feuille vaut un refus. */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  /** Information à lire. Se termine à la fermeture. */
  tell: (options: TellOptions) => Promise<void>;
}

interface Request {
  id: number;
  title: string;
  message?: string;
  confirmLabel?: string;
  closeLabel: string;
  resolve: (confirmed: boolean) => void;
}

const DialogsContext = createContext<Dialogs | null>(null);

/** À placer une fois, sous `SafeAreaProvider` et `ThemeProvider`. Une seule feuille à la fois. */
export function DialogsProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<readonly Request[]>([]);
  const waiting = useRef(new Map<number, Request>());
  const nextId = useRef(0);

  const ask = useCallback(
    (options: Omit<Request, 'id' | 'resolve'>) =>
      new Promise<boolean>((resolve) => {
        const request = { ...options, id: nextId.current++, resolve };
        waiting.current.set(request.id, request);
        setQueue((current) => [...current, request]);
      }),
    [],
  );

  const answer = (request: Request, confirmed: boolean) => {
    // Un double appui ne répond qu'une fois.
    if (!waiting.current.delete(request.id)) return;
    setQueue((current) => current.filter(({ id }) => id !== request.id));
    request.resolve(confirmed);
  };

  useEffect(() => {
    const pending = waiting.current;
    return () => {
      // Sans réponse, rien n'est jamais confirmé.
      pending.forEach(({ resolve }) => resolve(false));
      pending.clear();
    };
  }, []);

  const dialogs = useMemo<Dialogs>(
    () => ({
      confirm: ({ cancelLabel = 'Annuler', ...options }) =>
        ask({ ...options, closeLabel: cancelLabel }),
      tell: async ({ closeLabel = 'J’ai compris', ...options }) => {
        await ask({ ...options, closeLabel });
      },
    }),
    [ask],
  );

  const current = queue[0];
  return (
    <DialogsContext.Provider value={dialogs}>
      {children}
      {current ? (
        <Sheet
          key={current.id}
          visible
          title={current.title}
          onClose={() => answer(current, false)}
        >
          {current.message ? <AmaniText>{current.message}</AmaniText> : null}
          <View style={{ marginTop: spacing.md }}>
            {current.confirmLabel ? (
              <>
                <Button label={current.confirmLabel} onPress={() => answer(current, true)} />
                <TextLink
                  align="center"
                  label={current.closeLabel}
                  onPress={() => answer(current, false)}
                />
              </>
            ) : (
              <Button label={current.closeLabel} onPress={() => answer(current, false)} />
            )}
          </View>
        </Sheet>
      ) : null}
    </DialogsContext.Provider>
  );
}

export function useDialogs(): Dialogs {
  const dialogs = useContext(DialogsContext);
  if (!dialogs) throw new Error('useDialogs doit être utilisé sous DialogsProvider');
  return dialogs;
}
