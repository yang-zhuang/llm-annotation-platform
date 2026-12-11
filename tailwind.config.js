/** @type {import('tailwindcss').Config} */
export default {
    content:[
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            animation: {
                'breathing-red': 'breathingRed 2s ease-in-out infinite',
            },
            keyframes: {
                breathingRed: {
                    '0%, 100%': { backgroundColor: 'rgba(254, 226, 226, 0.4)' }, // bg-red-100
                    '50%': { backgroundColor: 'rgba(252, 165, 165, 0.1)' },   // 变淡
                }
            }
        },
    },
    plugins:[],
}