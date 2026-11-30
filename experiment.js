const jsPsych = initJsPsych();

const colorMap = {
    red: "f",
    blue: "j",
    green: "h",
    yellow: "k"
};

let trialCounter = 0;

const instructions = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: `
        <div class="instructions-box">
            <h2>Stroop Task Instructions</h2>
            <p>In this task, you will see colour words (RED, BLUE, GREEN, YELLOW) appear one at a time.</p>
            <p>Your goal is to identify the <strong>ink colour</strong> of the word as quickly and accurately as possible, while <strong>ignoring what the word says</strong>.</p>
            <p>Use the following keys to respond (this guide will stay visible during the task):</p>
            <ul>
                <li><strong>F</strong> = Red ink</li>
                <li><strong>J</strong> = Blue ink</li>
                <li><strong>H</strong> = Green ink</li>
                <li><strong>K</strong> = Yellow ink</li>
            </ul>
            <p><em>Press the <strong>SPACEBAR</strong> to begin.</em></p>
        </div>
    `,
    choices: [' ']
};

const congruentTrials = [];
const incongruentTrials = [];

for (const [wordColor, _] of Object.entries(colorMap)) {
    for (const [inkColor, key] of Object.entries(colorMap)) {
        const isCongruent = wordColor === inkColor;
        const trial = {
            word: wordColor.toUpperCase(),
            stimulus_color: inkColor,
            correct_response: key,
            congruency: isCongruent ? "congruent" : "incongruent"
        };

        if (isCongruent) {
            congruentTrials.push(trial);
        } else {
            incongruentTrials.push(trial);
        }
    }
}

const stroopTrial = {
    type: jsPsychHtmlKeyboardResponse,
    prompt: '<p class="key-prompt"><strong>F</strong> = Red &nbsp;|&nbsp; <strong>J</strong> = Blue &nbsp;|&nbsp; <strong>H</strong> = Green &nbsp;|&nbsp; <strong>K</strong> = Yellow</p>',
    stimulus: function () {
        const word = jsPsych.timelineVariable('word');
        const inkColor = jsPsych.timelineVariable('stimulus_color');
        return `<div class="stroop-stimulus" style="color: ${inkColor};">${word}</div>`;
    },
    choices: ["f", "j", "h", "k"],
    data: {
        task: 'stroop',
        word: jsPsych.timelineVariable('word'),
        stimulus_color: jsPsych.timelineVariable('stimulus_color'),
        correct_response: jsPsych.timelineVariable('correct_response'),
        congruency: jsPsych.timelineVariable('congruency')
    },
    on_finish: function (data) {
        trialCounter++;
        data.trial_number = trialCounter;
        data.correct = jsPsych.pluginAPI.compareKeys(data.response, data.correct_response);
    }
};

const allTrials = [
    ...congruentTrials,
    ...congruentTrials,
    ...congruentTrials,
    ...incongruentTrials
];

const stroopProcedure = {
    timeline: [stroopTrial],
    timeline_variables: allTrials,
    randomize_order: true,
    repetitions: 1
};

const endScreen = {
    type: jsPsychHtmlKeyboardResponse,
    stimulus: `
        <div class="end-box">
            <h2>Experiment Complete</h2>
            <p>Thank you for participating! Click the button below to download your results as a CSV file.</p>
            <button id="download-btn" type="button">Download Results (CSV)</button>
        </div>
    `,
    choices: 'NO_KEYS',
    on_load: function () {
        const btn = document.getElementById('download-btn');
        btn.addEventListener('click', function () {
            jsPsych.data
                .get()
                .filter({ task: 'stroop' })
                .ignore(['stimulus', 'trial_type', 'trial_index', 'time_elapsed', 'internal_node_id', 'task'])
                .localSave('csv', 'stroop_results.csv');
        });
    }
};

jsPsych.run([instructions, stroopProcedure, endScreen]);