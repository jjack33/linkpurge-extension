import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const iconsDir = path.join(rootDir, 'icons');
const manifestPath = path.join(rootDir, 'manifest.json');

// Ensure dist exists
if (!fs.existsSync(distDir)) {
    console.error('Dist directory does not exist. Run build first.');
    process.exit(1);
}

// 1. Process and Copy Manifest
console.log('Processing manifest.json...');
try {
    const manifestContent = fs.readFileSync(manifestPath, 'utf-8');
    const manifest = JSON.parse(manifestContent);

    // Fix paths for build artifact
    if (manifest.action && manifest.action.default_popup) {
        manifest.action.default_popup = manifest.action.default_popup.replace('dist/', '');
    }
    if (manifest.background && manifest.background.service_worker) {
        manifest.background.service_worker = manifest.background.service_worker.replace('dist/', '');
    }

    fs.writeFileSync(
        path.join(distDir, 'manifest.json'),
        JSON.stringify(manifest, null, 2)
    );
    console.log('✓ manifest.json copied and updated.');
} catch (error) {
    console.error('Error processing manifest:', error);
    process.exit(1);
}

// 2. Copy Icons
console.log('Copying icons...');
try {
    const destIconsDir = path.join(distDir, 'icons');
    if (!fs.existsSync(destIconsDir)) {
        fs.mkdirSync(destIconsDir, { recursive: true });
    }

    const icons = fs.readdirSync(iconsDir);
    for (const icon of icons) {
        fs.copyFileSync(
            path.join(iconsDir, icon),
            path.join(destIconsDir, icon)
        );
    }
    console.log('✓ Icons copied.');
} catch (error) {
    console.error('Error copying icons:', error);
    // Don't fail build if icons are missing, just warn
}

console.log('Post-build complete.');
