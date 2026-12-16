<?php
// Teil 2: Versuche nach Rollenkarten über die quiz_attempt-API, Zeugnisbuch-Kategorie, Kontrolle (GriA).
define('CLI_SCRIPT', true);
require(getenv('MOODLE_DIR') . '/config.php'); // MOODLE_DIR = Pfad zur Moodle-Installation
require_once($CFG->libdir . '/gradelib.php');
require_once($CFG->libdir . '/grade/grade_category.php');
require_once($CFG->libdir . '/grade/grade_item.php');
require_once($CFG->dirroot . '/mod/quiz/locallib.php');
use mod_quiz\quiz_settings;
use mod_quiz\quiz_attempt;

\core\session\manager::set_user(get_admin());
$uk = $DB->get_record('course', ['shortname' => 'SIM-UK'], '*', MUST_EXIST);
$zb = $DB->get_record('course', ['shortname' => 'SIM-ZB'], '*', MUST_EXIST);
$kn1 = $DB->get_record('quiz', ['course' => $uk->id, 'name' => 'KN 1: Pneumatik Grundlagen (Simulation)'], '*', MUST_EXIST);
$kn2 = $DB->get_record('quiz', ['course' => $uk->id, 'name' => 'KN 2: Druck und Kraft (Simulation)'], '*', MUST_EXIST);
$users = [];
foreach (['L1', 'L2', 'L3', 'L4', 'L5'] as $k) { $users[$k] = $DB->get_record('user', ['username' => strtolower($k)], '*', MUST_EXIST); }

// Reste aus dem ersten Lauf entfernen
foreach ([$kn1, $kn2] as $q) {
    foreach ($DB->get_records('quiz_attempts', ['quiz' => $q->id]) as $a) { quiz_delete_attempt($a, $q); }
}

$right = [1 => [1 => 'Pascal (Pa)', 2 => 1, 3 => 'Druckluft filtern und den Druck regeln', 4 => 'Durch eine Feder'],
          2 => [1 => '600', 2 => 'Sie vervierfacht sich', 3 => 1, 4 => '5 Anschlüsse und 2 Schaltstellungen', 5 => 'Drosselrückschlagventil']];
$wrong = [1 => [1 => 'Newton (N)', 2 => 0, 3 => 'Druckluft erzeugen', 4 => 'Von Hand'],
          2 => [1 => '60', 2 => 'Sie verdoppelt sich', 3 => 0, 4 => '5 Schaltstellungen und 2 Anschlüsse', 5 => 'Wechselventil']];
$cards = ['L1' => [[], []], 'L2' => [[4], [2, 5]], 'L3' => [[2, 3, 4], [1, 2, 4, 5]], 'L4' => [[], null], 'L5' => [[3, 4], [5]]];

$t = time() - 1800;
foreach ($cards as $k => $c) {
    foreach ([1 => $kn1, 2 => $kn2] as $n => $quiz) {
        $wr = $c[$n - 1];
        if ($wr === null) { continue; }
        $quizobj = quiz_settings::create($quiz->id, $users[$k]->id);
        $attempt = quiz_prepare_and_start_new_attempt($quizobj, 1, null, false, [], [], $users[$k]->id);
        $ao = quiz_attempt::create($attempt->id);
        $resp = [];
        foreach ($ao->get_slots() as $slot) {
            // Feste Reihenfolge: Slot = Fragennummer
            $resp[$slot] = ['answer' => in_array($slot, $wr) ? $wrong[$n][$slot] : $right[$n][$slot]];
        }
        $ao->process_submitted_actions($t, false, $resp);
        $ao->process_finish($t + 60, false);
        $t += 120;
    }
}

// Zeugnisbuch: Kategorie HKB A wie 5525 (nur anlegen, wenn noch nicht da)
if (!$DB->record_exists('grade_categories', ['courseid' => $zb->id, 'fullname' => 'HKB A'])) {
    $cat = new grade_category(['courseid' => $zb->id, 'fullname' => 'HKB A'], false);
    $cat->aggregation = GRADE_AGGREGATE_WEIGHTED_MEAN;
    $cat->aggregateonlygraded = 1;
    $cat->insert();
    $ci = $cat->load_grade_item();
    $ci->grademin = 1; $ci->grademax = 6; $ci->update();
    foreach (['HKB_A_TGL' => 40, 'HKB_A_AUT' => 40, 'HKB_A_WZP' => 20] as $id => $w) {
        $gi = new grade_item(['courseid' => $zb->id, 'itemtype' => 'manual', 'itemname' => $id, 'idnumber' => $id,
            'categoryid' => $cat->id, 'grademin' => 1, 'grademax' => 6, 'gradetype' => GRADE_TYPE_VALUE,
            'aggregationcoef' => $w], false);
        $gi->insert();
    }
}

foreach ([$kn1, $kn2] as $quiz) {
    $cm = get_coursemodule_from_instance('quiz', $quiz->id);
    echo "{$quiz->name} (cmid {$cm->id}, Bestwert " . round($quiz->grade, 2) . "): ";
    foreach ($users as $k => $u) {
        $g = $DB->get_field('quiz_grades', 'grade', ['quiz' => $quiz->id, 'userid' => $u->id]);
        echo "$k=" . ($g === false ? '–' : round($g, 2)) . ' ';
    }
    echo "\n";
}
echo "Übungskurs id {$uk->id}, Zeugnisbuch id {$zb->id}\n";
