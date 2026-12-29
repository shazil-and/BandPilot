// Framework code is stable across changes to BandPilot lessons and styles.
export default {
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {name: "react-runtime", test: /node_modules\/(react|react-dom|scheduler)\//},
          ],
        },
      },
    },
  },
};
