
export default async function handler(req, res) {
    const { city, type } = req.query;

    const API_KEY = process.env.OPENWEATHER_API_KEY;

    if (!API_KEY) {
        return res.status(500).json({
            message: "Weather API key is not configured."
        });
    }

    if (!city || !["weather", "forecast"].includes(type)) {
        return res.status(400).json({
            message: "Invalid city or request type."
        });
    }

    try {
        const url = new URL(
            `https://api.openweathermap.org/data/2.5/${type}`
        );

        url.searchParams.set("q", city);
        url.searchParams.set("appid", API_KEY);
        url.searchParams.set("units", "metric");

        const response = await fetch(url);

        const data = await response.json();

        return res.status(response.status).json(data);

    } catch (error) {
        return res.status(500).json({
            message: "Unable to retrieve weather data."
        });
    }
}
