import fs from "fs";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "data");
const TYPES_FILE = path.join(process.cwd(), "src", "types.ts");

// Read saved JSON files or fall back to default empty structures
function readDataFile(filename, fallback) {
  const filePath = path.join(DATA_DIR, filename);
  if (fs.existsSync(filePath)) {
    try {
      return JSON.parse(fs.readFileSync(filePath, "utf-8"));
    } catch (e) {
      console.error(`Error reading ${filename}:`, e);
    }
  }
  return fallback;
}

const products = readDataFile("products.json", []);
const cms = readDataFile("cms.json", {});
const coupons = readDataFile("coupons.json", []);
const customers = readDataFile("customers.json", []);
const orders = readDataFile("orders.json", []);

// Read current types.ts to preserve the interfaces
let typesContent = fs.readFileSync(TYPES_FILE, "utf-8");
const marker = "// Initial seed data";
const markerIndex = typesContent.indexOf(marker);

if (markerIndex === -1) {
  console.error("Marker '// Initial seed data' not found in types.ts!");
  process.exit(1);
}

// Slice types.ts up to the marker
const interfaces = typesContent.substring(0, markerIndex);

// Generate new types.ts file content
const newContent = `${interfaces}${marker}
export const INITIAL_PRODUCTS: Product[] = ${JSON.stringify(products, null, 2)};

export const INITIAL_CMS: CMSContent = ${JSON.stringify(cms, null, 2)};

export const INITIAL_COUPONS: Coupon[] = ${JSON.stringify(coupons, null, 2)};

export const INITIAL_CUSTOMERS: Customer[] = ${JSON.stringify(customers, null, 2)};

export const INITIAL_ORDERS: Order[] = ${JSON.stringify(orders, null, 2)};
`;

fs.writeFileSync(TYPES_FILE, newContent, "utf-8");
console.log("Successfully updated src/types.ts with your customized data and images!");
