type Evidence = {
  file: string
  width: number
  height: number
  caption: string
}
export type Case = {
  goal: string
  process: [string, string][]
  outcome: string
  limit: string
  screens: Evidence[]
}
const vend = (file: string, caption: string, height = 900) => ({
  file: "/work/vend3d/" + file + ".png",
  caption,
  width: 1440,
  height,
})
const flood = (file: string, caption: string) => ({
  file: "/work/floodguard/" + file + ".png",
  caption,
  width: 1362,
  height: 766,
})
export const cases: Record<string, Case> = {
  vend3d: {
    goal: "A shopper can spend time getting a design just right. How do you carry those choices from a rotating preview into the cart and back again?",
    process: [
      [
        "Start with a blank",
        "I built the storefront and the 3D studio together. Pick a product from the catalog, rotate it and change its color or surface finish in the same view.",
      ],
      [
        "Make a mark",
        "The SVG editor lets shoppers draw decals. They can also bring their own artwork to the product and check its placement against the 3D surface.",
      ],
      [
        "Keep the design",
        "I connected saved designs, carts and orders to Supabase. A shopper can come back to a design later, and the cart can sync again after a connection loss.",
      ],
    ],
    outcome: "The demo takes a configured product through checkout to a printable receipt.",
    limit: "Checkout is simulated. The demo does not take payment or fulfill orders.",
    screens: [
      vend("mug", "The live mug editor with the color and material controls open.", 1000),
      vend(
        "custom-1440",
        "Decal upload, product options and the controls for saving or adding to the cart.",
      ),
      vend("final-1440", "The shop catalog with a T-shirt, mug and insulated bottle."),
    ],
  },
  floodguard: {
    goal: "A point on a map looks precise. The historical data describes a whole tehsil, an administrative area in Pakistan. The interface needs to make that difference clear.",
    process: [
      [
        "Locate the tehsil",
        "I collected datasets and built the application and geospatial integration. Visitors choose a point or enter coordinates. The API finds the boundary that contains that point.",
      ],
      [
        "Classify historical frequency",
        "Mubashir Ali led training. A decision tree uses stored terrain, rainfall and vegetation features to classify historical flood frequency across four monsoon seasons.",
      ],
      [
        "Explain the result",
        "The map highlights the entire tehsil. Visitors can inspect its features and see which inputs mattered most to the tree overall. I also worked on validation and testing.",
      ],
    ],
    outcome:
      "The project report records 84.62% accuracy and 87.75% F1 on 78 held-out tehsils. The team split 520 labeled tehsils into 364 for training, 78 for validation and 78 for testing. The final refit used 442. These are reported evaluation results.",
    limit:
      "The classification describes 2022–2025 history at tehsil scale. It cannot tell you the risk to a particular property, issue live warnings or forecast a flood. The score is uncalibrated. Some maps are illustrative.",
    screens: [
      flood("02-ai-prediction-input", "Coordinates are the only required input."),
      flood(
        "03-ai-prediction-result-sukkur",
        "The Sukkur result highlights a simplified boundary around the entire tehsil.",
      ),
      flood(
        "04-result-features-and-importance",
        "Stored features and global feature importance for the decision tree.",
      ),
    ],
  },
  smartaid: {
    goal: "A roadside problem can happen far from a reliable connection. SmartAid brings text and image processing onto an Android phone so people can ask for information after setup.",
    process: [
      [
        "Prepare the device",
        "The app first downloads two compact models. Once setup is complete, routine questions and photos are processed locally.",
      ],
      [
        "Add context",
        "When a question includes a photo, SmolVLM2 describes the scene. Qwen 2.5 uses that context and the question to generate numbered steps. Only one engine stays active at a time to limit memory use.",
      ],
      [
        "Follow up",
        "People can ask for more detail, next steps or risks. A separate dialer interface displays emergency and non-emergency contacts.",
      ],
    ],
    outcome:
      "The team’s offline tests recorded approximately 13–36 seconds per response. Timing depends on the device and input.",
    limit:
      "Setup needs connectivity. SmartAid provides general information only. It cannot dispatch help or replace professional medical advice or emergency services.",
    screens: [],
  },
}
