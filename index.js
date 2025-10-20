console.log("Test Stream Abilities API JS loaded!");

// Check if wp.abilities exists
if (typeof wp !== 'undefined' && wp.abilities) {
    console.log("wp.abilities is available:", wp.abilities);

    const { getAbilities, executeAbility } = wp.abilities;

    const doSomethingWithAbilities = async () => {
        try {
            const abilities = await getAbilities();
            console.log(`Found ${abilities.length} abilities`);

            // List all abilities
            abilities.forEach((ability) => {
                console.log(`${ability.name}: ${ability.description}`);
            });

            // Get abilities in a specific category
            const dataAbilities = await getAbilities({ category: "data-retrieval" });
            console.log(`Found ${dataAbilities.length} data retrieval abilities`);

            // Execute our custom ability
            // Pass null instead of {} for abilities with no input
            const {name, description, url} = await executeAbility("my-plugin/get-site-info", {});
            console.log("Site:", name);
            console.log("Description:", description);
            console.log("URL:", url);
        } catch (error) {
            console.error("Error executing abilities:", error);
        }
    }

    doSomethingWithAbilities();
} else {
    console.warn("wp.abilities is NOT available!");
    console.log("Available wp objects:", Object.keys(window.wp || {}));

}
