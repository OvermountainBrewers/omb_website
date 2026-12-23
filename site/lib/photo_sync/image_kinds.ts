/// Which Drive images sharp's prebuilt binary can decode, and which it can't.
///
/// The planner uses `isCameraRaw` to skip a raw whose JPEG twin is in the
/// same folder. The converter uses both checks to send these files to Drive's
/// own JPEG rendering instead of sharp. Without that, sharp would quietly
/// decode the small TIFF preview embedded in a CR2 and publish a tiny photo.

const RAW_EXTENSIONS = new Set([
  "3fr",
  "arw",
  "cr2",
  "cr3",
  "crw",
  "dcr",
  "dng",
  "erf",
  "iiq",
  "kdc",
  "mef",
  "mos",
  "mrw",
  "nef",
  "nrw",
  "orf",
  "pef",
  "raf",
  "raw",
  "rw2",
  "rwl",
  "sr2",
  "srf",
  "srw",
  "x3f",
]);

const RAW_MIME_TYPES = new Set([
  "image/dng",
  "image/x-adobe-dng",
  "image/x-canon-cr2",
  "image/x-canon-cr3",
  "image/x-canon-crw",
  "image/x-dcraw",
  "image/x-fuji-raf",
  "image/x-hasselblad-3fr",
  "image/x-kodak-dcr",
  "image/x-minolta-mrw",
  "image/x-nikon-nef",
  "image/x-nikon-nrw",
  "image/x-olympus-orf",
  "image/x-panasonic-raw",
  "image/x-panasonic-rw2",
  "image/x-pentax-pef",
  "image/x-raw",
  "image/x-samsung-srw",
  "image/x-sigma-x3f",
  "image/x-sony-arw",
  "image/x-sony-sr2",
  "image/x-sony-srf",
]);

const HEIF_EXTENSIONS = new Set(["heic", "heif", "hif"]);

const HEIF_MIME_TYPES = new Set([
  "image/heic",
  "image/heic-sequence",
  "image/heif",
  "image/heif-sequence",
]);

interface NamedFile {
  name: string;
  mimeType: string;
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot === -1 ? "" : name.slice(dot + 1).toLowerCase();
}

/// The file name without its extension, lower-cased, so `IMG_1.CR2` and
/// `img_1.jpg` share a stem.
export function stemOf(name: string): string {
  const dot = name.lastIndexOf(".");
  return (dot === -1 ? name : name.slice(0, dot)).toLowerCase();
}

/// Checked by MIME type or extension: Drive sometimes labels a raw by one and
/// not the other.
export function isCameraRaw(file: NamedFile): boolean {
  return (
    RAW_MIME_TYPES.has(file.mimeType.toLowerCase()) ||
    RAW_EXTENSIONS.has(extensionOf(file.name))
  );
}

/// HEIC/HEIF, the format iPhones save photos in by default.
export function isHeif(file: NamedFile): boolean {
  return (
    HEIF_MIME_TYPES.has(file.mimeType.toLowerCase()) ||
    HEIF_EXTENSIONS.has(extensionOf(file.name))
  );
}

/// True when sharp must not be given the original file.
export function needsDriveRendering(file: NamedFile): boolean {
  return isCameraRaw(file) || isHeif(file);
}
