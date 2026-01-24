console.log('=== ELECTRON DEBUG ===');
console.log('typeof require:', typeof require);
console.log('require.resolve electron:', require.resolve('electron'));

try {
    const electron = require('electron');
    console.log('typeof electron:', typeof electron);
    console.log('electron:', electron);
    console.log('electron.app:', electron.app);
    console.log('electron.BrowserWindow:', electron.BrowserWindow);

    if (electron.app) {
        console.log('SUCCESS: electron.app is available!');
        electron.app.whenReady().then(() => {
            console.log('App is ready!');
            electron.app.quit();
        });
    } else {
        console.log('ERROR: electron.app is undefined!');
        process.exit(1);
    }
} catch (error) {
    console.log('ERROR requiring electron:', error);
    process.exit(1);
}
