import {
  Activity,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Bookmark,
  Calculator,
  Calendar,
  Camera,
  CircleDot,
  ClipboardPaste,
  Clock,
  Contact,
  Copy,
  Disc,
  FastForward,
  FilePlus,
  FileText,
  Flag,
  FolderOpen,
  Globe,
  Hash,
  Headphones,
  Home,
  Keyboard,
  Lock,
  LockOpen,
  LogOut,
  Mail,
  MessageSquare,
  Mic,
  Moon,
  Music,
  Pause,
  Phone,
  Play,
  Power,
  Printer,
  Redo2,
  RefreshCw,
  Rewind,
  Save,
  Scissors,
  Search,
  Settings,
  Shuffle,
  SkipBack,
  SkipForward,
  Smartphone,
  Square,
  Sun,
  SunDim,
  Undo2,
  User,
  UserCheck,
  UserPen,
  UserPlus,
  Users,
  Voicemail,
  Volume1,
  Volume2,
  VolumeX,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

function compactIconLabel(
  icon: React.ReactNode,
  label: string | undefined,
  title: string
) {
  return (
    <span
      className="flex flex-col items-center justify-center leading-none gap-0.5 max-w-full overflow-hidden px-0.5 pt-0.5 select-none"
      title={title}
      aria-label={title}
    >
      {icon}
      {label && (
        <span className="text-[7.5px] font-semibold tracking-tight opacity-90 leading-none truncate max-w-full">
          {label}
        </span>
      )}
    </span>
  );
}

const ICON_CLS = "w-3.5 h-3.5 stroke-[2] shrink-0";
const SINGLE_ICON_CLS = "w-4 h-4 stroke-[2] shrink-0";

export function renderHidUsageVisual(
  page: number,
  id: number,
  rawName?: string
): React.ReactNode | null {
  const title = rawName || `${page}:${id}`;

  if (page === 7) {
    switch (id) {
      case 79:
        return <ArrowRight className={SINGLE_ICON_CLS} aria-label="Right Arrow" />;
      case 80:
        return <ArrowLeft className={SINGLE_ICON_CLS} aria-label="Left Arrow" />;
      case 81:
        return <ArrowDown className={SINGLE_ICON_CLS} aria-label="Down Arrow" />;
      case 82:
        return <ArrowUp className={SINGLE_ICON_CLS} aria-label="Up Arrow" />;
      default:
        return null;
    }
  }

  if (page !== 12) {
    return null;
  }

  switch (id) {
    // Media & Audio
    case 4:
      return compactIconLabel(<Mic className={ICON_CLS} />, "MIC", title);
    case 5:
      return compactIconLabel(<Headphones className={ICON_CLS} />, "HP", title);
    case 48:
      return compactIconLabel(<Power className={ICON_CLS} />, "PWR", title);
    case 50:
    case 51:
    case 52:
      return compactIconLabel(<Moon className={ICON_CLS} />, "SLP", title);
    case 101:
      return compactIconLabel(<Camera className={ICON_CLS} />, "SNAP", title);
    case 111:
      return <Sun className={SINGLE_ICON_CLS} aria-label="Brightness Up" />;
    case 112:
      return <SunDim className={SINGLE_ICON_CLS} aria-label="Brightness Down" />;
    case 121:
      return compactIconLabel(<Keyboard className={ICON_CLS} />, "KB+", title);
    case 122:
      return compactIconLabel(<Keyboard className={ICON_CLS} />, "KB-", title);
    case 176:
      return <Play className={SINGLE_ICON_CLS} aria-label="Play" />;
    case 177:
      return <Pause className={SINGLE_ICON_CLS} aria-label="Pause" />;
    case 178:
      return compactIconLabel(<CircleDot className={ICON_CLS} />, "REC", title);
    case 179:
      return <FastForward className={SINGLE_ICON_CLS} aria-label="Fast Forward" />;
    case 180:
      return <Rewind className={SINGLE_ICON_CLS} aria-label="Rewind" />;
    case 181:
      return <SkipForward className={SINGLE_ICON_CLS} aria-label="Next Track" />;
    case 182:
      return <SkipBack className={SINGLE_ICON_CLS} aria-label="Previous Track" />;
    case 183:
      return <Square className={SINGLE_ICON_CLS} aria-label="Stop" />;
    case 184:
      return compactIconLabel(<Disc className={ICON_CLS} />, "EJT", title);
    case 185:
      return compactIconLabel(<Shuffle className={ICON_CLS} />, "RND", title);
    case 205:
      return <Play className={SINGLE_ICON_CLS} aria-label="Play / Pause" />;
    case 207:
      return compactIconLabel(<Mic className={ICON_CLS} />, "VOX", title);
    case 226:
      return <VolumeX className={SINGLE_ICON_CLS} aria-label="Mute" />;
    case 233:
      return <Volume2 className={SINGLE_ICON_CLS} aria-label="Volume Up" />;
    case 234:
      return <Volume1 className={SINGLE_ICON_CLS} aria-label="Volume Down" />;

    // Application Launch (AL)
    case 389:
      return compactIconLabel(<FileText className={ICON_CLS} />, "EDIT", title);
    case 394:
      return compactIconLabel(<Mail className={ICON_CLS} />, "MAIL", title);
    case 396:
      return compactIconLabel(<Voicemail className={ICON_CLS} />, "VM", title);
    case 397:
      return compactIconLabel(<Contact className={ICON_CLS} />, "CONT", title);
    case 398:
      return compactIconLabel(<Calendar className={ICON_CLS} />, "CAL", title);
    case 399:
    case 417:
      return compactIconLabel(<Activity className={ICON_CLS} />, "TASK", title);
    case 402:
      return compactIconLabel(<Calculator className={ICON_CLS} />, "CALC", title);
    case 404:
    case 436:
      return compactIconLabel(<FolderOpen className={ICON_CLS} />, "FILE", title);
    case 406:
      return compactIconLabel(<Globe className={ICON_CLS} />, "WEB", title);
    case 409:
    case 444:
      return compactIconLabel(<MessageSquare className={ICON_CLS} />, "CHAT", title);
    case 412:
    case 413:
      return compactIconLabel(<LogOut className={ICON_CLS} />, "OUT", title);
    case 414:
      return compactIconLabel(<Lock className={ICON_CLS} />, "LOCK", title);
    case 415:
      return compactIconLabel(<Settings className={ICON_CLS} />, "SET", title);
    case 435:
      return compactIconLabel(<Clock className={ICON_CLS} />, "CLK", title);
    case 455:
      return compactIconLabel(<Music className={ICON_CLS} />, "MUS", title);
    case 457:
      return compactIconLabel(<Users className={ICON_CLS} />, "SYNC", title);

    // Application Control (AC)
    case 513:
      return compactIconLabel(<FilePlus className={ICON_CLS} />, "NEW", title);
    case 514:
      return compactIconLabel(<FolderOpen className={ICON_CLS} />, "OPEN", title);
    case 515:
    case 516:
      return compactIconLabel(<X className={ICON_CLS} />, "CLS", title);
    case 519:
      return compactIconLabel(<Save className={ICON_CLS} />, "SAVE", title);
    case 520:
      return compactIconLabel(<Printer className={ICON_CLS} />, "PRNT", title);
    case 538:
      return compactIconLabel(<Undo2 className={ICON_CLS} />, "UNDO", title);
    case 539:
      return compactIconLabel(<Copy className={ICON_CLS} />, "COPY", title);
    case 540:
      return compactIconLabel(<Scissors className={ICON_CLS} />, "CUT", title);
    case 541:
      return compactIconLabel(<ClipboardPaste className={ICON_CLS} />, "PST", title);
    case 545:
      return compactIconLabel(<Search className={ICON_CLS} />, "FIND", title);
    case 547:
      return compactIconLabel(<Home className={ICON_CLS} />, "HOME", title);
    case 548:
      return compactIconLabel(<ArrowLeft className={ICON_CLS} />, "BACK", title);
    case 549:
      return compactIconLabel(<ArrowRight className={ICON_CLS} />, "FWD", title);
    case 550:
      return compactIconLabel(<Square className={ICON_CLS} />, "STOP", title);
    case 551:
      return compactIconLabel(<RefreshCw className={ICON_CLS} />, "REFR", title);
    case 554:
      return compactIconLabel(<Bookmark className={ICON_CLS} />, "BMK", title);
    case 557:
      return compactIconLabel(<ZoomIn className={ICON_CLS} />, "Z+", title);
    case 558:
      return compactIconLabel(<ZoomOut className={ICON_CLS} />, "Z-", title);
    case 619:
      return compactIconLabel(<Lock className={ICON_CLS} />, "LOCK", title);
    case 620:
      return compactIconLabel(<LockOpen className={ICON_CLS} />, "UNLK", title);
    case 633:
      return compactIconLabel(<Redo2 className={ICON_CLS} />, "REDO", title);

    // Contact Usages (1280..1300)
    case 1280:
      return compactIconLabel(<UserPen className={ICON_CLS} />, "Edit", title);
    case 1281:
      return compactIconLabel(<UserPlus className={ICON_CLS} />, "Add", title);
    case 1282:
      return compactIconLabel(<UserCheck className={ICON_CLS} />, "Act", title);
    case 1283:
      return compactIconLabel(<Hash className={ICON_CLS} />, "Idx", title);
    case 1284:
      return compactIconLabel(<User className={ICON_CLS} />, "Nick", title);
    case 1285:
      return compactIconLabel(<User className={ICON_CLS} />, "First", title);
    case 1286:
      return compactIconLabel(<User className={ICON_CLS} />, "Last", title);
    case 1287:
      return compactIconLabel(<Contact className={ICON_CLS} />, "Full", title);
    case 1288:
      return compactIconLabel(<Phone className={ICON_CLS} />, "Pers", title);
    case 1289:
      return compactIconLabel(<Phone className={ICON_CLS} />, "Work", title);
    case 1290:
      return compactIconLabel(<Smartphone className={ICON_CLS} />, "Mob", title);
    case 1291:
      return compactIconLabel(<Phone className={ICON_CLS} />, "Pgr", title);
    case 1292:
      return compactIconLabel(<Printer className={ICON_CLS} />, "Fax", title);
    case 1293:
      return compactIconLabel(<Phone className={ICON_CLS} />, "Oth", title);
    case 1294:
      return compactIconLabel(<Mail className={ICON_CLS} />, "Pers", title);
    case 1295:
      return compactIconLabel(<Mail className={ICON_CLS} />, "Work", title);
    case 1296:
      return compactIconLabel(<Mail className={ICON_CLS} />, "Oth", title);
    case 1297:
      return compactIconLabel(<Mail className={ICON_CLS} />, "Main", title);
    case 1298:
      return compactIconLabel(<Zap className={ICON_CLS} />, "Dial", title);
    case 1299:
      return compactIconLabel(<Flag className={ICON_CLS} />, "Flag", title);
    case 1300:
      return compactIconLabel(<Contact className={ICON_CLS} />, "Misc", title);

    default:
      return null;
  }
}
