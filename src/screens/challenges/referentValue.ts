import { formatPrice } from '../../components';
import { spiritualPrice } from '../../services/chatUnlock';

/** Même prix pour tous les référents spirituels. Les spécialistes fixent le leur. */
export const REFERENT_VALUE = formatPrice(spiritualPrice, 'XOF');
