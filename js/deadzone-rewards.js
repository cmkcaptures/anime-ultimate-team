const REWARD_IDS = {
  rz1: 'muzan_demon_king',
  dt1: 'hiei_dragon_of_the_darkness_flame',
  db1: 'broly_lssj_untamed',
  pk1: 'ash_pikachu_world_monarch',
  'court-unwritten': 'yhwach_the_almighty_futur',
  'ng-afo': 'all_for_one_quirk_overload',
  'ng-dio': 'dio_za_warudo',
  'ng-uchiha': 'obito_six_paths',
  'ng-dragon': 'acnologia_dragon_king',
  'ng-ant': 'meruem_ant_king',
  'ng-tc': 'zeldris_executioner',
  'ng-buu': 'super_buu_gohan',
  s7dz2: 'nx_goku_ssjb_kk',
  'ng-monarch': 'antares_dragon_monarch',
}

export function deadZoneReward(card) {
  if (card?.crucibleReward) return 'crucible'
  if (card?.chronicleReward) return 'chronicle'
  return (card?.r === 'M' || card?.next) ? Object.keys(REWARD_IDS).find(zone => REWARD_IDS[zone] === card.id) : undefined
}

export function deadZoneCleared(zone, cleared = []) {
  return zone.stages.length > 0 && zone.stages.every(stage => cleared.includes(stage.n))
}
