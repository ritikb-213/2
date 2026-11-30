import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faHeartPulse, faHandshake, faAward, faBookOpen, faMountain, faBullseye, faGem, faUserShield,
  faScaleBalanced, faChartLine, faEarthAsia, faFileContract, faRegistered, faLandmark,
  faBuildingCircleCheck, faUser, faPeopleGroup, faUserTie, faHandshakeSimple, faHouseUser, faUsers,
  faChessKnight, faBuilding, faHandHoldingHeart, faRocket, faCalendarCheck, faFileCode,
  faDiagramProject, faGavel, faHandHoldingDollar, faReceipt, faFileInvoice, faIdCard,
} from '@fortawesome/free-solid-svg-icons';

// Icons referenced by name from the data files (explicit imports keep the bundle tree-shaken).
const registry = {
  faHeartPulse, faHandshake, faAward, faBookOpen, faMountain, faBullseye, faGem, faUserShield,
  faScaleBalanced, faChartLine, faEarthAsia, faFileContract, faRegistered, faLandmark,
  faBuildingCircleCheck, faUser, faPeopleGroup, faUserTie, faHandshakeSimple, faHouseUser, faUsers,
  faChessKnight, faBuilding, faHandHoldingHeart, faRocket, faCalendarCheck, faFileCode,
  faDiagramProject, faGavel, faHandHoldingDollar, faReceipt, faFileInvoice, faIdCard,
};

export default function Icon({ name, icon, ...rest }) {
  const def = icon || registry[name];
  if (!def) return null;
  return <FontAwesomeIcon icon={def} {...rest} />;
}
