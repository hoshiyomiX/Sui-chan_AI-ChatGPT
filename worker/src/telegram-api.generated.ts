// Generated from Telegram official Markdown by scripts/snapshot-telegram.ts.
// Structural types do not validate semantic permissions, limits or conditional requirements.
export interface ResponseParameters {
  migrate_to_chat_id?: number;
  retry_after?: number;
}
export interface Update {
  update_id: number;
  message?: Message;
  edited_message?: Message;
  channel_post?: Message;
  edited_channel_post?: Message;
  business_connection?: BusinessConnection;
  business_message?: Message;
  edited_business_message?: Message;
  deleted_business_messages?: BusinessMessagesDeleted;
  guest_message?: Message;
  message_reaction?: MessageReactionUpdated;
  message_reaction_count?: MessageReactionCountUpdated;
  inline_query?: InlineQuery;
  chosen_inline_result?: ChosenInlineResult;
  callback_query?: CallbackQuery;
  widget_query?: WidgetQuery;
  shared_widget_query?: SharedWidgetQuery;
  shipping_query?: ShippingQuery;
  pre_checkout_query?: PreCheckoutQuery;
  purchased_paid_media?: PaidMediaPurchased;
  poll?: Poll;
  poll_answer?: PollAnswer;
  my_chat_member?: ChatMemberUpdated;
  chat_member?: ChatMemberUpdated;
  chat_join_request?: ChatJoinRequest;
  chat_boost?: ChatBoostUpdated;
  removed_chat_boost?: ChatBoostRemoved;
  managed_bot?: ManagedBotUpdated;
  subscription?: BotSubscriptionUpdated;
  stopped_message_generation?: MessageGenerationStopped;
}
export interface Video {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  duration: number;
  thumbnail?: PhotoSize;
  cover?: Array<PhotoSize>;
  start_timestamp?: number;
  qualities?: Array<VideoQuality>;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
}
export interface PhotoSize {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  file_size?: number;
}
export interface BotCommand {
  command: string;
  description: string;
  is_ephemeral?: boolean;
}
export interface Game {
  title: string;
  description: string;
  photo: Array<PhotoSize>;
  text?: string;
  text_entities?: Array<MessageEntity>;
  animation?: Animation;
}
export interface InlineQueryResultGame {
  type: string;
  id: string;
  game_short_name: string;
  reply_markup?: InlineKeyboardMarkup;
}
export interface CallbackQuery {
  id: string;
  from: User;
  message?: MaybeInaccessibleMessage;
  inline_message_id?: string;
  chat_instance: string;
  data?: string;
  game_short_name?: string;
}
export interface InlineKeyboardButton {
  text: string;
  icon_custom_emoji_id?: string;
  style?: string;
  url?: string;
  callback_data?: string;
  web_app?: WebAppInfo;
  login_url?: LoginUrl;
  switch_inline_query?: string;
  switch_inline_query_current_chat?: string;
}
export interface WebhookInfo {
  url: string;
  has_custom_certificate: boolean;
  pending_update_count: number;
  ip_address?: string;
  last_error_date?: number;
  last_error_message?: string;
  last_synchronization_error_date?: number;
  max_connections?: number;
  allowed_updates?: Array<string>;
}
export interface BotFullInfo {
  id: number;
  is_bot: true;
  first_name: string;
  username?: string;
  active_usernames?: Array<string>;
  can_join_groups: boolean;
  can_read_all_group_messages: boolean;
  supports_guest_queries: boolean;
  supports_inline_queries: boolean;
  inline_query_placeholder?: string;
  needs_inline_query_location: boolean;
  can_connect_to_business: boolean;
  has_main_web_app: boolean;
  has_topics_enabled: boolean;
  allows_users_to_create_topics: boolean;
  has_topic_sidebar: boolean;
  can_manage_bots: boolean;
  supports_join_request_queries: boolean;
}
export interface User {
  id: number;
  is_bot: boolean;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
  is_premium?: true;
  added_to_attachment_menu?: true;
}
export interface Chat {
  id: number;
  type: string;
  title?: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  is_forum?: true;
  is_direct_messages?: true;
}
export interface ChatFullInfo {
  id: number;
  type: string;
  title?: string;
  username?: string;
  first_name?: string;
  last_name?: string;
  is_forum?: true;
  is_direct_messages?: true;
  accent_color_id: number;
  max_reaction_count: number;
  photo?: ChatPhoto;
  active_usernames?: Array<string>;
  birthdate?: Birthdate;
  business_intro?: BusinessIntro;
  business_location?: BusinessLocation;
  business_opening_hours?: BusinessOpeningHours;
  personal_chat?: Chat;
  parent_chat?: Chat;
  available_reactions?: Array<ReactionType>;
  background_custom_emoji_id?: string;
  profile_accent_color_id?: number;
  profile_background_custom_emoji_id?: string;
  emoji_status_custom_emoji_id?: string;
  emoji_status_expiration_date?: number;
  bio?: string;
  has_private_forwards?: true;
  has_restricted_voice_and_video_messages?: true;
  join_to_send_messages?: true;
  join_by_request?: true;
  description?: string;
  invite_link?: string;
  pinned_message?: Message;
  permissions?: ChatPermissions;
  accepted_gift_types: AcceptedGiftTypes;
  can_send_paid_media?: true;
  slow_mode_delay?: number;
  unrestrict_boost_count?: number;
  message_auto_delete_time?: number;
  has_aggressive_anti_spam_enabled?: true;
  has_hidden_members?: true;
  has_protected_content?: true;
  has_visible_history?: true;
  sticker_set_name?: string;
  can_set_sticker_set?: true;
  custom_emoji_sticker_set_name?: string;
  linked_chat_id?: number;
  location?: ChatLocation;
  rating?: UserRating;
  first_profile_audio?: Audio;
  unique_gift_colors?: UniqueGiftColors;
  paid_message_star_count?: number;
  guard_bot?: User;
  community?: Community;
  ton_wallet_card?: TonWalletCard;
  share_theme?: ChatShareTheme;
}
export interface Message {
  message_id: number;
  message_thread_id?: number;
  direct_messages_topic?: DirectMessagesTopic;
  from?: User;
  sender_chat?: Chat;
  sender_boost_count?: number;
  sender_business_bot?: User;
  sender_tag?: string;
  receiver_user?: User;
  ephemeral_message_id?: number;
  date: number;
  guest_query_id?: string;
  business_connection_id?: string;
  chat: Chat;
  forward_origin?: MessageOrigin;
  is_topic_message?: true;
  is_automatic_forward?: true;
  reply_to_message?: Message;
  external_reply?: ExternalReplyInfo;
  quote?: TextQuote;
  reply_to_story?: Story;
  reply_to_checklist_task_id?: number;
  reply_to_poll_option_id?: string;
  via_bot?: User;
  guest_bot_caller_user?: User;
  guest_bot_caller_chat?: Chat;
  edit_date?: number;
  has_protected_content?: true;
  is_from_offline?: true;
  is_paid_post?: true;
  media_group_id?: string;
  author_signature?: string;
  paid_star_count?: number;
  text?: string;
  entities?: Array<MessageEntity>;
  link_preview_options?: LinkPreviewOptions;
  suggested_post_info?: SuggestedPostInfo;
  effect_id?: string;
  rich_message?: RichMessage;
  animation?: Animation;
  audio?: Audio;
  document?: Document;
  live_photo?: LivePhoto;
  paid_media?: PaidMediaInfo;
  photo?: Array<PhotoSize>;
  sticker?: Sticker;
  story?: Story;
  video?: Video;
  video_note?: VideoNote;
  voice?: Voice;
  widget?: Widget;
  caption?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: true;
  has_media_spoiler?: true;
  checklist?: Checklist;
  contact?: Contact;
  dice?: Dice;
  game?: Game;
  poll?: Poll;
  venue?: Venue;
  location?: Location;
  new_chat_members?: Array<User>;
  left_chat_member?: User;
  chat_owner_left?: ChatOwnerLeft;
  chat_owner_changed?: ChatOwnerChanged;
  new_chat_title?: string;
  new_chat_photo?: Array<PhotoSize>;
  delete_chat_photo?: true;
  group_chat_created?: true;
  supergroup_chat_created?: true;
  channel_chat_created?: true;
  message_auto_delete_timer_changed?: MessageAutoDeleteTimerChanged;
  migrate_to_chat_id?: number;
  migrate_from_chat_id?: number;
  pinned_message?: MaybeInaccessibleMessage;
  invoice?: Invoice;
  successful_payment?: SuccessfulPayment;
  refunded_payment?: RefundedPayment;
  users_shared?: UsersShared;
  chat_shared?: ChatShared;
  gift?: GiftInfo;
  unique_gift?: UniqueGiftInfo;
  gift_upgrade_sent?: GiftInfo;
  connected_website?: string;
  write_access_allowed?: WriteAccessAllowed;
  passport_data?: PassportData;
  proximity_alert_triggered?: ProximityAlertTriggered;
  boost_added?: ChatBoostAdded;
  chat_background_set?: ChatBackground;
  checklist_tasks_done?: ChecklistTasksDone;
  checklist_tasks_added?: ChecklistTasksAdded;
  community_chat_added?: CommunityChatAdded;
  community_chat_joined?: CommunityChatJoined;
  community_chat_removed?: CommunityChatRemoved;
  direct_message_price_changed?: DirectMessagePriceChanged;
  forum_topic_created?: ForumTopicCreated;
  forum_topic_edited?: ForumTopicEdited;
  forum_topic_closed?: ForumTopicClosed;
  forum_topic_reopened?: ForumTopicReopened;
  general_forum_topic_hidden?: GeneralForumTopicHidden;
  general_forum_topic_unhidden?: GeneralForumTopicUnhidden;
  giveaway_created?: GiveawayCreated;
  giveaway?: Giveaway;
  giveaway_winners?: GiveawayWinners;
  giveaway_completed?: GiveawayCompleted;
  managed_bot_created?: ManagedBotCreated;
  paid_message_price_changed?: PaidMessagePriceChanged;
  paid_messages_waived?: PaidMessagesWaived;
  poll_option_added?: PollOptionAdded;
  poll_option_deleted?: PollOptionDeleted;
  suggested_post_approved?: SuggestedPostApproved;
  suggested_post_approval_failed?: SuggestedPostApprovalFailed;
  suggested_post_declined?: SuggestedPostDeclined;
  suggested_post_paid?: SuggestedPostPaid;
  suggested_post_refunded?: SuggestedPostRefunded;
  ton_wallet_transfer?: TonWalletTransfer;
  video_chat_scheduled?: VideoChatScheduled;
  video_chat_started?: VideoChatStarted;
  video_chat_ended?: VideoChatEnded;
  video_chat_participants_invited?: VideoChatParticipantsInvited;
  web_app_data?: WebAppData;
  reply_markup?: InlineKeyboardMarkup;
}
export interface MessageId {
  message_id: number;
}
export interface InaccessibleMessage {
  chat: Chat;
  message_id: number;
  date: number;
}
export type MaybeInaccessibleMessage = Message | InaccessibleMessage;
export interface MessageEntity {
  type: string;
  offset: number;
  length: number;
  url?: string;
  user?: User;
  language?: string;
  custom_emoji_id?: string;
  unix_time?: number;
  date_time_format?: string;
}
export interface TextQuote {
  text: string;
  entities?: Array<MessageEntity>;
  rich_texts?: Array<RichText>;
  position: number;
  is_manual?: true;
}
export interface ExternalReplyInfo {
  origin: MessageOrigin;
  chat?: Chat;
  message_id?: number;
  link_preview_options?: LinkPreviewOptions;
  animation?: Animation;
  audio?: Audio;
  document?: Document;
  live_photo?: LivePhoto;
  paid_media?: PaidMediaInfo;
  photo?: Array<PhotoSize>;
  sticker?: Sticker;
  story?: Story;
  video?: Video;
  video_note?: VideoNote;
  voice?: Voice;
  widget?: Widget;
  has_media_spoiler?: true;
  checklist?: Checklist;
  contact?: Contact;
  dice?: Dice;
  game?: Game;
  giveaway?: Giveaway;
  giveaway_winners?: GiveawayWinners;
  invoice?: Invoice;
  location?: Location;
  poll?: Poll;
  venue?: Venue;
}
export interface ReplyParameters {
  message_id?: number;
  chat_id?: number | string;
  ephemeral_message_id?: number;
  allow_sending_without_reply?: boolean;
  quote?: string;
  quote_parse_mode?: string;
  quote_entities?: Array<MessageEntity>;
  quote_rich_texts?: Array<RichText>;
  quote_position?: number;
  checklist_task_id?: number;
  poll_option_id?: string;
}
export interface EphemeralMessageParameters {
  receiver_user_id?: number;
  callback_query_id?: string;
  replace_callback_query_message?: boolean;
}
export type MessageOrigin = MessageOriginUser | MessageOriginHiddenUser | MessageOriginChat | MessageOriginChannel;
export interface MessageOriginUser {
  type: string;
  date: number;
  sender_user: User;
}
export interface MessageOriginHiddenUser {
  type: string;
  date: number;
  sender_user_name: string;
}
export interface MessageOriginChat {
  type: string;
  date: number;
  sender_chat: Chat;
  author_signature?: string;
}
export interface MessageOriginChannel {
  type: string;
  date: number;
  chat: Chat;
  message_id: number;
  author_signature?: string;
}
export interface Animation {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  duration: number;
  thumbnail?: PhotoSize;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
}
export interface Audio {
  file_id: string;
  file_unique_id: string;
  duration: number;
  performer?: string;
  title?: string;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
  thumbnail?: PhotoSize;
}
export interface Document {
  file_id: string;
  file_unique_id: string;
  thumbnail?: PhotoSize;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
}
export interface LivePhoto {
  photo?: Array<PhotoSize>;
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  duration: number;
  mime_type?: string;
  file_size?: number;
}
export interface Story {
  chat: Chat;
  id: number;
}
export interface VideoQuality {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  codec: string;
  file_size?: number;
}
export interface VideoNote {
  file_id: string;
  file_unique_id: string;
  length: number;
  duration: number;
  thumbnail?: PhotoSize;
  file_size?: number;
}
export interface Voice {
  file_id: string;
  file_unique_id: string;
  duration: number;
  mime_type?: string;
  file_size?: number;
}
export interface Widget {
  id?: string;
  width?: number;
  height?: number;
  html: string;
  public_data?: string;
  chat_data?: string;
}
export interface PaidMediaInfo {
  star_count: number;
  paid_media: Array<PaidMedia>;
}
export type PaidMedia = PaidMediaLivePhoto | PaidMediaPhoto | PaidMediaPreview | PaidMediaVideo;
export interface PaidMediaLivePhoto {
  type: string;
  live_photo: LivePhoto;
}
export interface PaidMediaPhoto {
  type: string;
  photo: Array<PhotoSize>;
}
export interface PaidMediaPreview {
  type: string;
  width?: number;
  height?: number;
  duration?: number;
}
export interface PaidMediaVideo {
  type: string;
  video: Video;
}
export interface Contact {
  phone_number: string;
  first_name: string;
  last_name?: string;
  user_id?: number;
  vcard?: string;
}
export interface Dice {
  emoji: string;
  value: number;
}
export interface Link {
  url: string;
}
export interface PollMedia {
  animation?: Animation;
  audio?: Audio;
  document?: Document;
  link?: Link;
  live_photo?: LivePhoto;
  location?: Location;
  photo?: Array<PhotoSize>;
  sticker?: Sticker;
  venue?: Venue;
  video?: Video;
}
export type InputPollMedia = InputMediaAnimation | InputMediaAudio | InputMediaDocument | InputMediaLivePhoto | InputMediaLocation | InputMediaPhoto | InputMediaVenue | InputMediaVideo;
export type InputPollOptionMedia = InputMediaAnimation | InputMediaLink | InputMediaLivePhoto | InputMediaLocation | InputMediaPhoto | InputMediaSticker | InputMediaVenue | InputMediaVideo;
export interface PollOption {
  persistent_id: string;
  text: string;
  text_entities?: Array<MessageEntity>;
  media?: PollMedia;
  voter_count: number;
  added_by_user?: User;
  added_by_chat?: Chat;
  addition_date?: number;
}
export interface InputPollOption {
  text: string;
  text_parse_mode?: string;
  text_entities?: Array<MessageEntity>;
  media?: InputPollOptionMedia;
}
export interface PollAnswer {
  poll_id: string;
  voter_chat?: Chat;
  user?: User;
  option_ids: Array<number>;
  option_persistent_ids: Array<string>;
}
export interface Poll {
  id: string;
  question: string;
  question_entities?: Array<MessageEntity>;
  options: Array<PollOption>;
  total_voter_count: number;
  is_closed: boolean;
  is_anonymous: boolean;
  type: string;
  allows_multiple_answers: boolean;
  allows_revoting: boolean;
  members_only: boolean;
  country_codes?: Array<string>;
  correct_option_ids?: Array<number>;
  explanation?: string;
  explanation_entities?: Array<MessageEntity>;
  explanation_media?: PollMedia;
  open_period?: number;
  close_date?: number;
  description?: string;
  description_entities?: Array<MessageEntity>;
  media?: PollMedia;
}
export interface ChecklistTask {
  id: number;
  text: string;
  text_entities?: Array<MessageEntity>;
  completed_by_user?: User;
  completed_by_chat?: Chat;
  completion_date?: number;
}
export interface Checklist {
  title: string;
  title_entities?: Array<MessageEntity>;
  tasks: Array<ChecklistTask>;
  others_can_add_tasks?: true;
  others_can_mark_tasks_as_done?: true;
}
export interface InputChecklistTask {
  id: number;
  text: string;
  parse_mode?: string;
  text_entities?: Array<MessageEntity>;
}
export interface InputChecklist {
  title: string;
  parse_mode?: string;
  title_entities?: Array<MessageEntity>;
  tasks: Array<InputChecklistTask>;
  others_can_add_tasks?: boolean;
  others_can_mark_tasks_as_done?: boolean;
}
export interface Location {
  latitude: number;
  longitude: number;
  horizontal_accuracy?: number;
  live_period?: number;
  heading?: number;
  proximity_alert_radius?: number;
}
export interface Venue {
  location: Location;
  title: string;
  address: string;
  foursquare_id?: string;
  foursquare_type?: string;
  google_place_id?: string;
  google_place_type?: string;
}
export interface WebAppData {
  data: string;
  button_text: string;
}
export interface ProximityAlertTriggered {
  traveler: User;
  watcher: User;
  distance: number;
}
export interface MessageAutoDeleteTimerChanged {
  message_auto_delete_time: number;
}
export interface ManagedBotCreated {
  bot: User;
}
export interface ManagedBotUpdated {
  user: User;
  bot: User;
}
export interface BotSubscriptionUpdated {
  user: User;
  invoice_payload: string;
  state: string;
}
export interface MessageGenerationStopped {
  chat: Chat;
  message_thread_id?: number;
  draft_id: number;
}
export interface PollOptionAdded {
  poll_message?: MaybeInaccessibleMessage;
  option_persistent_id: string;
  option_text: string;
  option_text_entities?: Array<MessageEntity>;
}
export interface PollOptionDeleted {
  poll_message?: MaybeInaccessibleMessage;
  option_persistent_id: string;
  option_text: string;
  option_text_entities?: Array<MessageEntity>;
}
export interface ChatBoostAdded {
  boost_count: number;
}
export type BackgroundFill = BackgroundFillSolid | BackgroundFillGradient | BackgroundFillFreeformGradient;
export interface BackgroundFillSolid {
  type: string;
  color: number;
}
export interface BackgroundFillGradient {
  type: string;
  top_color: number;
  bottom_color: number;
  rotation_angle: number;
}
export interface BackgroundFillFreeformGradient {
  type: string;
  colors: Array<number>;
}
export type BackgroundType = BackgroundTypeFill | BackgroundTypeWallpaper | BackgroundTypePattern | BackgroundTypeChatTheme;
export interface BackgroundTypeFill {
  type: string;
  fill: BackgroundFill;
  dark_theme_dimming: number;
}
export interface BackgroundTypeWallpaper {
  type: string;
  document: Document;
  dark_theme_dimming: number;
  is_blurred?: true;
  is_moving?: true;
}
export interface BackgroundTypePattern {
  type: string;
  document: Document;
  fill: BackgroundFill;
  intensity: number;
  is_inverted?: true;
  is_moving?: true;
}
export interface BackgroundTypeChatTheme {
  type: string;
  theme_name: string;
}
export interface ChatBackground {
  type: BackgroundType;
}
export interface ChecklistTasksDone {
  checklist_message?: Message;
  marked_as_done_task_ids?: Array<number>;
  marked_as_not_done_task_ids?: Array<number>;
}
export interface ChecklistTasksAdded {
  checklist_message?: Message;
  tasks: Array<ChecklistTask>;
}
export interface CommunityChatAdded {
  community: Community;
}
export interface CommunityChatJoined {
  community: Community;
}
export type CommunityChatRemoved = Record<string, unknown>;
export interface ForumTopicCreated {
  name: string;
  icon_color: number;
  icon_custom_emoji_id?: string;
  is_name_implicit?: true;
}
export type ForumTopicClosed = Record<string, unknown>;
export interface ForumTopicEdited {
  name?: string;
  icon_custom_emoji_id?: string;
}
export type ForumTopicReopened = Record<string, unknown>;
export type GeneralForumTopicHidden = Record<string, unknown>;
export type GeneralForumTopicUnhidden = Record<string, unknown>;
export interface SharedUser {
  user_id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  photo?: Array<PhotoSize>;
}
export interface UsersShared {
  request_id: number;
  users: Array<SharedUser>;
}
export interface ChatShared {
  request_id: number;
  chat_id: number;
  title?: string;
  username?: string;
  photo?: Array<PhotoSize>;
}
export interface WriteAccessAllowed {
  from_request?: boolean;
  web_app_name?: string;
  from_attachment_menu?: boolean;
  inviter?: User;
}
export interface VideoChatScheduled {
  start_date: number;
}
export type VideoChatStarted = Record<string, unknown>;
export interface VideoChatEnded {
  duration: number;
}
export interface VideoChatParticipantsInvited {
  users: Array<User>;
}
export interface PaidMessagePriceChanged {
  paid_message_star_count: number;
}
export interface DirectMessagePriceChanged {
  are_direct_messages_enabled: boolean;
  direct_message_star_count?: number;
}
export interface SuggestedPostApproved {
  suggested_post_message?: Message;
  price?: SuggestedPostPrice;
  send_date: number;
}
export interface SuggestedPostApprovalFailed {
  suggested_post_message?: Message;
  price: SuggestedPostPrice;
}
export interface SuggestedPostDeclined {
  suggested_post_message?: Message;
  comment?: string;
}
export interface SuggestedPostPaid {
  suggested_post_message?: Message;
  currency: string;
  amount?: number;
  star_amount?: StarAmount;
}
export interface SuggestedPostRefunded {
  suggested_post_message?: Message;
  reason: string;
}
export type PaidMessagesWaived = Record<string, unknown>;
export interface TonWalletTransfer {
  transaction_id: string;
  peer_address: string;
  amount: string;
  comment?: string;
}
export interface GiveawayCreated {
  prize_star_count?: number;
}
export interface Giveaway {
  chats: Array<Chat>;
  winners_selection_date: number;
  winner_count: number;
  only_new_members?: true;
  has_public_winners?: true;
  prize_description?: string;
  country_codes?: Array<string>;
  prize_star_count?: number;
  premium_subscription_month_count?: number;
}
export interface GiveawayWinners {
  chat: Chat;
  giveaway_message_id: number;
  winners_selection_date: number;
  winner_count: number;
  winners: Array<User>;
  additional_chat_count?: number;
  prize_star_count?: number;
  premium_subscription_month_count?: number;
  unclaimed_prize_count?: number;
  only_new_members?: true;
  was_refunded?: true;
  prize_description?: string;
}
export interface GiveawayCompleted {
  winner_count: number;
  unclaimed_prize_count?: number;
  giveaway_message?: Message;
  is_star_giveaway?: true;
}
export interface LinkPreviewOptions {
  is_disabled?: boolean;
  url?: string;
  prefer_small_media?: boolean;
  prefer_large_media?: boolean;
  show_above_text?: boolean;
}
export interface SuggestedPostPrice {
  currency: string;
  amount: number;
}
export interface SuggestedPostInfo {
  state: string;
  price?: SuggestedPostPrice;
  send_date?: number;
}
export interface SuggestedPostParameters {
  price?: SuggestedPostPrice;
  send_date?: number;
}
export interface DirectMessagesTopic {
  topic_id: number;
  user?: User;
}
export interface UserProfilePhotos {
  total_count: number;
  photos: Array<Array<PhotoSize>>;
}
export interface UserProfileAudios {
  total_count: number;
  audios: Array<Audio>;
}
export interface File {
  file_id: string;
  file_unique_id: string;
  file_size?: number;
  file_path?: string;
}
export interface WebAppInfo {
  url: string;
}
export interface ReplyKeyboardMarkup {
  keyboard: Array<Array<KeyboardButton>>;
  is_persistent?: boolean;
  resize_keyboard?: boolean;
  one_time_keyboard?: boolean;
  input_field_placeholder?: string;
  selective?: boolean;
}
export interface KeyboardButton {
  text: string;
  icon_custom_emoji_id?: string;
  style?: string;
  request_users?: KeyboardButtonRequestUsers;
  request_chat?: KeyboardButtonRequestChat;
  request_managed_bot?: KeyboardButtonRequestManagedBot;
  request_contact?: boolean;
  request_location?: boolean;
  request_poll?: KeyboardButtonPollType;
  web_app?: WebAppInfo;
}
export interface KeyboardButtonRequestUsers {
  request_id: number;
  user_is_bot?: boolean;
  user_is_premium?: boolean;
  max_quantity?: number;
  request_name?: boolean;
  request_username?: boolean;
  request_photo?: boolean;
}
export interface KeyboardButtonRequestChat {
  request_id: number;
  chat_is_channel: boolean;
  chat_is_forum?: boolean;
  chat_has_username?: boolean;
  chat_is_created?: boolean;
  user_administrator_rights?: ChatAdministratorRights;
  bot_administrator_rights?: ChatAdministratorRights;
  bot_is_member?: boolean;
  request_title?: boolean;
  request_username?: boolean;
  request_photo?: boolean;
}
export interface KeyboardButtonRequestManagedBot {
  request_id: number;
  suggested_name?: string;
  suggested_username?: string;
}
export interface KeyboardButtonPollType {
  type?: string;
}
export interface ReplyKeyboardRemove {
  remove_keyboard: true;
  selective?: boolean;
}
export interface InlineKeyboardMarkup {
  inline_keyboard: Array<Array<InlineKeyboardButton>>;
  force_reply?: boolean;
}
export interface LoginUrl {
  url: string;
}
export interface SwitchInlineQueryChosenChat {
  query?: string;
  allow_user_chats?: boolean;
  allow_bot_chats?: boolean;
  allow_group_chats?: boolean;
  allow_channel_chats?: boolean;
}
export interface CopyTextButton {
  text: string;
}
export type DisabledButton = Record<string, unknown>;
export type WidgetQueryType = WidgetQueryTypeData | WidgetQueryTypeSignData | WidgetQueryTypeSentTransaction;
export interface WidgetQueryTypeData {
  type: string;
  wallet_card?: TonWalletCard;
}
export interface WidgetQueryTypeSignData {
  type: string;
  wallet: WidgetQueryWallet;
  sign_data: string;
}
export interface WidgetQueryTypeSentTransaction {
  type: string;
  wallet: WidgetQueryWallet;
  msg_hash: string;
}
export interface WidgetQueryWallet {
  address: string;
  amount: string;
  public_key?: string;
  state_init?: string;
}
export interface WidgetQuery {
  id: string;
  from: User;
  chat?: Chat;
  message_id?: number;
  inline_message_id?: string;
  chat_instance: string;
  chat_type?: string;
  type: WidgetQueryType;
  data: string;
  widget_id?: string;
}
export interface SharedWidgetQuery {
  id: string;
  from: User;
  type: WidgetQueryType;
  data: string;
  widget_id: string;
}
export interface ForceReply {
  force_reply: true;
  input_field_placeholder?: string;
  selective?: boolean;
}
export interface Community {
  id: number;
  name: string;
}
export interface ChatPhoto {
  small_file_id: string;
  small_file_unique_id: string;
  big_file_id: string;
  big_file_unique_id: string;
}
export interface ChatInviteLink {
  invite_link: string;
  creator: User;
  creates_join_request: boolean;
  is_primary: boolean;
  is_revoked: boolean;
  name?: string;
  expire_date?: number;
  member_limit?: number;
  pending_join_request_count?: number;
  subscription_period?: number;
  subscription_price?: number;
}
export interface ChatAdministratorRights {
  is_anonymous: boolean;
  can_manage_chat: boolean;
  can_delete_messages: boolean;
  can_manage_video_chats: boolean;
  can_restrict_members: boolean;
  can_promote_members: boolean;
  can_change_info: boolean;
  can_invite_users: boolean;
  can_post_stories: boolean;
  can_edit_stories: boolean;
  can_delete_stories: boolean;
  can_post_messages?: boolean;
  can_edit_messages?: boolean;
  can_pin_messages?: boolean;
  can_manage_topics?: boolean;
  can_manage_direct_messages?: boolean;
  can_manage_tags?: boolean;
  can_send_welcome_messages: boolean;
}
export interface ChatMemberUpdated {
  chat: Chat;
  from: User;
  date: number;
  old_chat_member: ChatMember;
  new_chat_member: ChatMember;
  invite_link?: ChatInviteLink;
  via_join_request?: boolean;
  via_chat_folder_invite_link?: boolean;
}
export type ChatMember = ChatMemberOwner | ChatMemberAdministrator | ChatMemberMember | ChatMemberRestricted | ChatMemberLeft | ChatMemberBanned;
export interface ChatMemberOwner {
  status: string;
  user: User;
  is_anonymous: boolean;
  custom_title?: string;
}
export interface ChatMemberAdministrator {
  status: string;
  user: User;
  can_be_edited: boolean;
  is_anonymous: boolean;
  can_manage_chat: boolean;
  can_delete_messages: boolean;
  can_manage_video_chats: boolean;
  can_restrict_members: boolean;
  can_promote_members: boolean;
  can_change_info: boolean;
  can_invite_users: boolean;
  can_post_stories: boolean;
  can_edit_stories: boolean;
  can_delete_stories: boolean;
  can_post_messages?: boolean;
  can_edit_messages?: boolean;
  can_pin_messages?: boolean;
  can_manage_topics?: boolean;
  can_manage_direct_messages?: boolean;
  can_manage_tags?: boolean;
  can_send_welcome_messages: boolean;
  custom_title?: string;
}
export interface ChatMemberMember {
  status: string;
  tag?: string;
  user: User;
  until_date?: number;
}
export interface ChatMemberRestricted {
  status: string;
  tag?: string;
  user: User;
  is_member: boolean;
  can_send_messages: boolean;
  can_send_audios: boolean;
  can_send_documents: boolean;
  can_send_photos: boolean;
  can_send_videos: boolean;
  can_send_video_notes: boolean;
  can_send_voice_notes: boolean;
  can_send_polls: boolean;
  can_send_other_messages: boolean;
  can_add_web_page_previews: boolean;
  can_react_to_messages: boolean;
  can_edit_tag: boolean;
  can_change_info: boolean;
  can_invite_users: boolean;
  can_pin_messages: boolean;
  can_manage_topics: boolean;
  until_date: number;
}
export interface ChatMemberLeft {
  status: string;
  user: User;
}
export interface ChatMemberBanned {
  status: string;
  user: User;
  until_date: number;
}
export interface ChatJoinRequest {
  chat: Chat;
  from: User;
  user_chat_id: number;
  date: number;
  bio?: string;
  invite_link?: ChatInviteLink;
  query_id?: string;
}
export interface ChatPermissions {
  can_send_messages?: boolean;
  can_send_audios?: boolean;
  can_send_documents?: boolean;
  can_send_photos?: boolean;
  can_send_videos?: boolean;
  can_send_video_notes?: boolean;
  can_send_voice_notes?: boolean;
  can_send_polls?: boolean;
  can_send_other_messages?: boolean;
  can_add_web_page_previews?: boolean;
  can_react_to_messages?: boolean;
  can_edit_tag?: boolean;
  can_change_info?: boolean;
  can_invite_users?: boolean;
  can_pin_messages?: boolean;
  can_manage_topics?: boolean;
}
export interface Birthdate {
  day: number;
  month: number;
  year?: number;
}
export interface BusinessIntro {
  title?: string;
  message?: string;
  sticker?: Sticker;
}
export interface BusinessLocation {
  address: string;
  location?: Location;
}
export interface BusinessOpeningHoursInterval {
  opening_minute: number;
  closing_minute: number;
}
export interface BusinessOpeningHours {
  time_zone_name: string;
  opening_hours: Array<BusinessOpeningHoursInterval>;
}
export interface UserRating {
  level: number;
  rating: number;
  current_level_rating: number;
  next_level_rating?: number;
}
export interface AreaPosition {
  x_percentage: number;
  y_percentage: number;
  width_percentage: number;
  height_percentage: number;
  rotation_angle: number;
  corner_radius_percentage: number;
}
export interface TonNft {
  address: string;
  collection_address?: string;
  index: string;
  name: string;
  description: string;
  attributes?: Array<TonNftAttribute>;
  gift?: UniqueGift;
}
export interface TonNftAttribute {
  trait_type: string;
  value: string;
}
export interface TonWalletCardSticker {
  position: AreaPosition;
  nft: TonNft;
}
export interface TonWalletCard {
  address: string;
  amount: string;
  stickers: Array<TonWalletCardSticker>;
  background_nft_address?: string;
}
export type EmojiType = EmojiTypeEmoji | EmojiTypeCustomEmoji;
export interface EmojiTypeEmoji {
  type: string;
  emoji: string;
}
export interface EmojiTypeCustomEmoji {
  type: string;
  custom_emoji_id: string;
}
export type ChatShareTheme = ChatShareThemeEmoji | ChatShareThemeUniqueGift;
export interface ChatShareThemeEmoji {
  type: string;
  emojis: Array<EmojiType>;
  background_backdrop_id?: number;
}
export interface ChatShareThemeUniqueGift {
  type: string;
  gift: UniqueGift;
}
export interface ChatShareThemeBackdrops {
  backdrops: Array<ChatShareThemeBackdrop>;
}
export interface ChatShareThemeBackdrop {
  id: number;
  name: string;
  colors: UniqueGiftBackdropColors;
}
export interface LocationAddress {
  country_code: string;
  state?: string;
  city?: string;
  street?: string;
}
export type StoryAreaType = StoryAreaTypeLocation | StoryAreaTypeSuggestedReaction | StoryAreaTypeLink | StoryAreaTypeWeather | StoryAreaTypeUniqueGift;
export interface StoryAreaTypeLocation {
  type: string;
  latitude: number;
  longitude: number;
  address?: LocationAddress;
}
export interface StoryAreaTypeSuggestedReaction {
  type: string;
  reaction_type: ReactionType;
  is_dark?: boolean;
  is_flipped?: boolean;
}
export interface StoryAreaTypeLink {
  type: string;
  url: string;
}
export interface StoryAreaTypeWeather {
  type: string;
  temperature: number;
  emoji: string;
  background_color: number;
}
export interface StoryAreaTypeUniqueGift {
  type: string;
  name: string;
}
export interface StoryArea {
  position: AreaPosition;
  type: StoryAreaType;
}
export interface ChatLocation {
  location: Location;
  address: string;
}
export type ReactionType = ReactionTypeEmoji | ReactionTypeCustomEmoji | ReactionTypePaid;
export interface ReactionTypeEmoji {
  type: string;
  emoji: string;
}
export interface ReactionTypeCustomEmoji {
  type: string;
  custom_emoji_id: string;
}
export interface ReactionTypePaid {
  type: string;
}
export interface ReactionCount {
  type: ReactionType;
  total_count: number;
}
export interface MessageReactionUpdated {
  chat: Chat;
  message_id: number;
  user?: User;
  actor_chat?: Chat;
  date: number;
  old_reaction: Array<ReactionType>;
  new_reaction: Array<ReactionType>;
}
export interface MessageReactionCountUpdated {
  chat: Chat;
  message_id: number;
  date: number;
  reactions: Array<ReactionCount>;
}
export interface ForumTopic {
  message_thread_id: number;
  name: string;
  icon_color: number;
  icon_custom_emoji_id?: string;
  is_name_implicit?: true;
}
export interface GiftBackground {
  center_color: number;
  edge_color: number;
  text_color: number;
}
export interface Gift {
  id: string;
  sticker: Sticker;
  star_count: number;
  upgrade_star_count?: number;
  is_premium?: true;
  has_colors?: true;
  total_count?: number;
  remaining_count?: number;
  personal_total_count?: number;
  personal_remaining_count?: number;
  background?: GiftBackground;
  unique_gift_variant_count?: number;
  publisher_chat?: Chat;
}
export interface Gifts {
  gifts: Array<Gift>;
}
export interface UniqueGiftModel {
  name: string;
  sticker: Sticker;
  rarity_per_mille: number;
  rarity?: string;
}
export interface UniqueGiftSymbol {
  name: string;
  sticker: Sticker;
  rarity_per_mille: number;
}
export interface UniqueGiftBackdropColors {
  center_color: number;
  edge_color: number;
  symbol_color: number;
  text_color: number;
}
export interface UniqueGiftBackdrop {
  name: string;
  colors: UniqueGiftBackdropColors;
  rarity_per_mille: number;
}
export interface UniqueGiftColors {
  model_custom_emoji_id: string;
  symbol_custom_emoji_id: string;
  light_theme_main_color: number;
  light_theme_other_colors: Array<number>;
  dark_theme_main_color: number;
  dark_theme_other_colors: Array<number>;
}
export interface UniqueGift {
  gift_id: string;
  base_name: string;
  name: string;
  number: number;
  model: UniqueGiftModel;
  symbol: UniqueGiftSymbol;
  backdrop: UniqueGiftBackdrop;
  is_premium?: true;
  is_burned?: true;
  is_from_blockchain?: true;
  colors?: UniqueGiftColors;
  publisher_chat?: Chat;
}
export interface GiftInfo {
  gift: Gift;
  owned_gift_id?: string;
  convert_star_count?: number;
  prepaid_upgrade_star_count?: number;
  is_upgrade_separate?: true;
  can_be_upgraded?: true;
  text?: string;
  entities?: Array<MessageEntity>;
  is_private?: true;
  unique_gift_number?: number;
}
export interface UniqueGiftInfo {
  gift: UniqueGift;
  origin: string;
  text?: string;
  entities?: Array<MessageEntity>;
  is_private?: true;
  last_resale_currency?: string;
  last_resale_amount?: number;
  owned_gift_id?: string;
  transfer_star_count?: number;
  next_transfer_date?: number;
}
export type OwnedGift = OwnedGiftRegular | OwnedGiftUnique;
export interface OwnedGiftRegular {
  type: string;
  gift: Gift;
  owned_gift_id?: string;
  sender_user?: User;
  send_date: number;
  text?: string;
  entities?: Array<MessageEntity>;
  is_private?: true;
  is_saved?: true;
  can_be_upgraded?: true;
  was_refunded?: true;
  convert_star_count?: number;
  prepaid_upgrade_star_count?: number;
  is_upgrade_separate?: true;
  unique_gift_number?: number;
}
export interface OwnedGiftUnique {
  type: string;
  gift: UniqueGift;
  owned_gift_id?: string;
  sender_user?: User;
  send_date: number;
  is_saved?: true;
  can_be_transferred?: true;
  transfer_star_count?: number;
  next_transfer_date?: number;
}
export interface OwnedGifts {
  total_count: number;
  gifts: Array<OwnedGift>;
  next_offset?: string;
}
export interface BotAccessSettings {
  is_access_restricted: boolean;
  added_users?: Array<User>;
}
export interface AcceptedGiftTypes {
  unlimited_gifts: boolean;
  limited_gifts: boolean;
  unique_gifts: boolean;
  premium_subscription: boolean;
  gifts_from_channels: boolean;
}
export interface StarAmount {
  amount: number;
  nanostar_amount?: number;
}
export type BotCommandScope = BotCommandScopeDefault | BotCommandScopeAllPrivateChats | BotCommandScopeAllGroupChats | BotCommandScopeAllChatAdministrators | BotCommandScopeChat | BotCommandScopeChatAdministrators | BotCommandScopeChatMember;
export interface BotCommandScopeDefault {
  type: string;
}
export interface BotCommandScopeAllPrivateChats {
  type: string;
}
export interface BotCommandScopeAllGroupChats {
  type: string;
}
export interface BotCommandScopeAllChatAdministrators {
  type: string;
}
export interface BotCommandScopeChat {
  type: string;
  chat_id: number | string;
}
export interface BotCommandScopeChatAdministrators {
  type: string;
  chat_id: number | string;
}
export interface BotCommandScopeChatMember {
  type: string;
  chat_id: number | string;
  user_id: number;
}
export interface BotName {
  name: string;
}
export interface BotDescription {
  description: string;
}
export interface BotShortDescription {
  short_description: string;
}
export type MenuButton = MenuButtonCommands | MenuButtonWebApp | MenuButtonDefault;
export interface MenuButtonCommands {
  type: string;
}
export interface MenuButtonWebApp {
  type: string;
  text: string;
  web_app: WebAppInfo;
}
export interface MenuButtonDefault {
  type: string;
}
export type ChatBoostSource = ChatBoostSourcePremium | ChatBoostSourceGiftCode | ChatBoostSourceGiveaway;
export interface ChatBoostSourcePremium {
  source: string;
  user: User;
}
export interface ChatBoostSourceGiftCode {
  source: string;
  user: User;
}
export interface ChatBoostSourceGiveaway {
  source: string;
  giveaway_message_id: number;
  user?: User;
  prize_star_count?: number;
  is_unclaimed?: true;
}
export interface ChatBoost {
  boost_id: string;
  add_date: number;
  expiration_date: number;
  source: ChatBoostSource;
}
export interface ChatBoostUpdated {
  chat: Chat;
  boost: ChatBoost;
}
export interface ChatBoostRemoved {
  chat: Chat;
  boost_id: string;
  remove_date: number;
  source: ChatBoostSource;
}
export interface ChatOwnerLeft {
  new_owner?: User;
}
export interface ChatOwnerChanged {
  new_owner: User;
}
export interface UserChatBoosts {
  boosts: Array<ChatBoost>;
}
export interface BusinessBotRights {
  can_reply?: true;
  can_read_messages?: true;
  can_delete_sent_messages?: true;
  can_delete_all_messages?: true;
  can_edit_name?: true;
  can_edit_bio?: true;
  can_edit_profile_photo?: true;
  can_edit_username?: true;
  can_change_gift_settings?: true;
  can_view_gifts_and_stars?: true;
  can_convert_gifts_to_stars?: true;
  can_transfer_and_upgrade_gifts?: true;
  can_transfer_stars?: true;
  can_manage_stories?: true;
}
export interface BusinessConnection {
  id: string;
  user: User;
  user_chat_id: number;
  date: number;
  rights?: BusinessBotRights;
  is_enabled: boolean;
}
export interface BusinessMessagesDeleted {
  business_connection_id: string;
  chat: Chat;
  message_ids: Array<number>;
}
export interface SentWebAppMessage {
  inline_message_id?: string;
}
export interface SentGuestMessage {
  inline_message_id: string;
}
export interface PreparedInlineMessage {
  id: string;
  expiration_date: number;
}
export interface PreparedKeyboardButton {
  id: string;
}
export type InputMedia = InputMediaAnimation | InputMediaAudio | InputMediaDocument | InputMediaLivePhoto | InputMediaPhoto | InputMediaVideo;
export interface InputMediaAnimation {
  type: "animation";
  media: string | Blob;
  thumbnail?: string | Blob;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  width?: number;
  height?: number;
  duration?: number;
  has_spoiler?: boolean;
}
export interface InputMediaAudio {
  type: "audio";
  media: string | Blob;
  thumbnail?: string | Blob;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  duration?: number;
  performer?: string;
  title?: string;
}
export interface InputMediaDocument {
  type: "document";
  media: string | Blob;
  thumbnail?: string | Blob;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  disable_content_type_detection?: boolean;
}
export interface InputMediaLink {
  type: "link";
  url: string;
}
export interface InputMediaLivePhoto {
  type: "live_photo";
  media: string | Blob;
  photo: string | Blob;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  has_spoiler?: boolean;
}
export interface InputMediaLocation {
  type: "location";
  latitude: number;
  longitude: number;
  horizontal_accuracy?: number;
}
export interface InputMediaPhoto {
  type: "photo";
  media: string | Blob;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  has_spoiler?: boolean;
}
export interface InputMediaSticker {
  type: "sticker";
  media: string | Blob;
  emoji?: string;
}
export interface InputMediaVenue {
  type: "venue";
  latitude: number;
  longitude: number;
  title: string;
  address: string;
  foursquare_id?: string;
  foursquare_type?: string;
  google_place_id?: string;
  google_place_type?: string;
}
export interface InputMediaVideo {
  type: "video";
  media: string | Blob;
  thumbnail?: string | Blob;
  cover?: string | Blob;
  start_timestamp?: number;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  width?: number;
  height?: number;
  duration?: number;
  supports_streaming?: boolean;
  has_spoiler?: boolean;
}
export interface InputMediaVoiceNote {
  type: "voice_note";
  media: string | Blob;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  duration?: number;
}
export type InputPaidMedia = InputPaidMediaLivePhoto | InputPaidMediaPhoto | InputPaidMediaVideo;
export interface InputPaidMediaLivePhoto {
  type: "live_photo";
  media: string | Blob;
  photo: string | Blob;
}
export interface InputPaidMediaPhoto {
  type: "photo";
  media: string | Blob;
}
export interface InputPaidMediaVideo {
  type: "video";
  media: string | Blob;
  thumbnail?: string | Blob;
  cover?: string | Blob;
  start_timestamp?: number;
  width?: number;
  height?: number;
  duration?: number;
  supports_streaming?: boolean;
}
export type InputProfilePhoto = InputProfilePhotoStatic | InputProfilePhotoAnimated;
export interface InputProfilePhotoStatic {
  type: "static";
  photo: string | Blob;
}
export interface InputProfilePhotoAnimated {
  type: "animated";
  animation: string | Blob;
  main_frame_timestamp?: number;
}
export type InputStoryContent = InputStoryContentPhoto | InputStoryContentVideo;
export interface InputStoryContentPhoto {
  type: "photo";
  photo: string | Blob;
}
export interface InputStoryContentVideo {
  type: "video";
  video: string | Blob;
  duration?: number;
  cover_frame_timestamp?: number;
  is_animation?: boolean;
}
export interface Sticker {
  file_id: string;
  file_unique_id: string;
  type: string;
  width: number;
  height: number;
  is_animated: boolean;
  is_video: boolean;
  thumbnail?: PhotoSize;
  emoji?: string;
  set_name?: string;
  premium_animation?: File;
  mask_position?: MaskPosition;
  custom_emoji_id?: string;
  needs_repainting?: true;
  file_size?: number;
}
export interface StickerSet {
  name: string;
  title: string;
  sticker_type: string;
  stickers: Array<Sticker>;
  thumbnail?: PhotoSize;
}
export interface MaskPosition {
  point: string;
  x_shift: number;
  y_shift: number;
  scale: number;
}
export interface InputSticker {
  sticker: string | Blob;
  format: string;
  emoji_list: Array<string>;
  mask_position?: MaskPosition;
  keywords?: Array<string>;
}
export interface InlineQuery {
  id: string;
  from: User;
  query: string;
  offset: string;
  chat_type?: string;
  location?: Location;
}
export interface InlineQueryResultsButton {
  text: string;
  web_app?: WebAppInfo;
  start_parameter?: string;
}
export type InlineQueryResult = InlineQueryResultCachedAudio | InlineQueryResultCachedDocument | InlineQueryResultCachedGif | InlineQueryResultCachedMpeg4Gif | InlineQueryResultCachedPhoto | InlineQueryResultCachedSticker | InlineQueryResultCachedVideo | InlineQueryResultCachedVoice | InlineQueryResultArticle | InlineQueryResultAudio | InlineQueryResultContact | InlineQueryResultGame | InlineQueryResultDocument | InlineQueryResultGif | InlineQueryResultLocation | InlineQueryResultMpeg4Gif | InlineQueryResultPhoto | InlineQueryResultVenue | InlineQueryResultVideo | InlineQueryResultVoice;
export interface InlineQueryResultArticle {
  type: string;
  id: string;
  title: string;
  input_message_content: InputMessageContent;
  reply_markup?: InlineKeyboardMarkup;
  url?: string;
  description?: string;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}
export interface InlineQueryResultPhoto {
  type: string;
  id: string;
  photo_url: string;
  thumbnail_url: string;
  photo_width?: number;
  photo_height?: number;
  title?: string;
  description?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultGif {
  type: string;
  id: string;
  gif_url: string;
  gif_width?: number;
  gif_height?: number;
  gif_duration?: number;
  thumbnail_url: string;
  thumbnail_mime_type?: string;
  title?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultMpeg4Gif {
  type: string;
  id: string;
  mpeg4_url: string;
  mpeg4_width?: number;
  mpeg4_height?: number;
  mpeg4_duration?: number;
  thumbnail_url: string;
  thumbnail_mime_type?: string;
  title?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultVideo {
  type: string;
  id: string;
  video_url: string;
  mime_type: string;
  thumbnail_url: string;
  title: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  video_width?: number;
  video_height?: number;
  video_duration?: number;
  description?: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultAudio {
  type: string;
  id: string;
  audio_url: string;
  title: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  performer?: string;
  audio_duration?: number;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultVoice {
  type: string;
  id: string;
  voice_url: string;
  title: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  voice_duration?: number;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultDocument {
  type: string;
  id: string;
  title: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  document_url: string;
  mime_type: string;
  description?: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}
export interface InlineQueryResultLocation {
  type: string;
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  horizontal_accuracy?: number;
  live_period?: number;
  heading?: number;
  proximity_alert_radius?: number;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}
export interface InlineQueryResultVenue {
  type: string;
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  address: string;
  foursquare_id?: string;
  foursquare_type?: string;
  google_place_id?: string;
  google_place_type?: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}
export interface InlineQueryResultContact {
  type: string;
  id: string;
  phone_number: string;
  first_name: string;
  last_name?: string;
  vcard?: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
  thumbnail_url?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
}
export interface InlineQueryResultCachedPhoto {
  type: string;
  id: string;
  photo_file_id: string;
  title?: string;
  description?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultCachedGif {
  type: string;
  id: string;
  gif_file_id: string;
  title?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultCachedMpeg4Gif {
  type: string;
  id: string;
  mpeg4_file_id: string;
  title?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultCachedSticker {
  type: string;
  id: string;
  sticker_file_id: string;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultCachedDocument {
  type: string;
  id: string;
  title: string;
  document_file_id: string;
  description?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultCachedVideo {
  type: string;
  id: string;
  video_file_id: string;
  title: string;
  description?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultCachedVoice {
  type: string;
  id: string;
  voice_file_id: string;
  title: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export interface InlineQueryResultCachedAudio {
  type: string;
  id: string;
  audio_file_id: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  reply_markup?: InlineKeyboardMarkup;
  input_message_content?: InputMessageContent;
}
export type InputMessageContent = InputTextMessageContent | InputRichMessageContent | InputLocationMessageContent | InputVenueMessageContent | InputContactMessageContent | InputInvoiceMessageContent | InputWidgetMessageContent | InputSharedWidgetMessageContent;
export interface InputTextMessageContent {
  message_text: string;
  parse_mode?: string;
  entities?: Array<MessageEntity>;
  link_preview_options?: LinkPreviewOptions;
}
export interface InputRichMessageContent {
  rich_message: InputRichMessage;
}
export interface InputLocationMessageContent {
  latitude: number;
  longitude: number;
  horizontal_accuracy?: number;
  live_period?: number;
  heading?: number;
  proximity_alert_radius?: number;
}
export interface InputVenueMessageContent {
  latitude: number;
  longitude: number;
  title: string;
  address: string;
  foursquare_id?: string;
  foursquare_type?: string;
  google_place_id?: string;
  google_place_type?: string;
}
export interface InputContactMessageContent {
  phone_number: string;
  first_name: string;
  last_name?: string;
  vcard?: string;
}
export interface InputInvoiceMessageContent {
  title: string;
  description: string;
  payload: string;
  provider_token?: string;
  currency: string;
  prices: Array<LabeledPrice>;
  max_tip_amount?: number;
  suggested_tip_amounts?: Array<number>;
  provider_data?: string;
  photo_url?: string;
  photo_size?: number;
  photo_width?: number;
  photo_height?: number;
  need_name?: boolean;
  need_phone_number?: boolean;
  need_email?: boolean;
  need_shipping_address?: boolean;
  send_phone_number_to_provider?: boolean;
  send_email_to_provider?: boolean;
  is_flexible?: boolean;
}
export interface InputWidgetMessageContent {
  html: string;
  width?: number;
  height?: number;
  public_data?: string;
  chat_data?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
  allow_queries?: boolean;
  is_shared?: boolean;
}
export interface InputSharedWidgetMessageContent {
  widget_id: string;
  chat_data?: string;
  caption?: string;
  parse_mode?: string;
  caption_entities?: Array<MessageEntity>;
  show_caption_above_media?: boolean;
}
export interface ChosenInlineResult {
  result_id: string;
  from: User;
  location?: Location;
  inline_message_id?: string;
  query: string;
}
export interface LabeledPrice {
  label: string;
  amount: number;
}
export interface Invoice {
  title: string;
  description: string;
  start_parameter: string;
  currency: string;
  total_amount: number;
}
export interface ShippingAddress {
  country_code: string;
  state: string;
  city: string;
  street_line1: string;
  street_line2: string;
  post_code: string;
}
export interface OrderInfo {
  name?: string;
  phone_number?: string;
  email?: string;
  shipping_address?: ShippingAddress;
}
export interface ShippingOption {
  id: string;
  title: string;
  prices: Array<LabeledPrice>;
}
export interface SuccessfulPayment {
  currency: string;
  total_amount: number;
  invoice_payload: string;
  subscription_expiration_date?: number;
  is_recurring?: true;
  is_first_recurring?: true;
  shipping_option_id?: string;
  order_info?: OrderInfo;
  telegram_payment_charge_id: string;
  provider_payment_charge_id: string;
}
export interface RefundedPayment {
  currency: string;
  total_amount: number;
  invoice_payload: string;
  telegram_payment_charge_id: string;
  provider_payment_charge_id?: string;
}
export interface ShippingQuery {
  id: string;
  from: User;
  invoice_payload: string;
  shipping_address: ShippingAddress;
}
export interface PreCheckoutQuery {
  id: string;
  from: User;
  currency: string;
  total_amount: number;
  invoice_payload: string;
  shipping_option_id?: string;
  order_info?: OrderInfo;
}
export interface PaidMediaPurchased {
  from: User;
  paid_media_payload: string;
}
export type RevenueWithdrawalState = RevenueWithdrawalStatePending | RevenueWithdrawalStateSucceeded | RevenueWithdrawalStateFailed;
export interface RevenueWithdrawalStatePending {
  type: string;
}
export interface RevenueWithdrawalStateSucceeded {
  type: string;
  date: number;
  url: string;
}
export interface RevenueWithdrawalStateFailed {
  type: string;
}
export interface AffiliateInfo {
  affiliate_user?: User;
  affiliate_chat?: Chat;
  commission_per_mille: number;
  amount: number;
  nanostar_amount?: number;
}
export type TransactionPartner = TransactionPartnerUser | TransactionPartnerChat | TransactionPartnerAffiliateProgram | TransactionPartnerFragment | TransactionPartnerTelegramAds | TransactionPartnerTelegramApi | TransactionPartnerOther;
export interface TransactionPartnerUser {
  type: string;
  transaction_type: string;
  user: User;
  affiliate?: AffiliateInfo;
  invoice_payload?: string;
  subscription_period?: number;
  paid_media?: Array<PaidMedia>;
  paid_media_payload?: string;
  gift?: Gift;
  premium_subscription_duration?: number;
}
export interface TransactionPartnerChat {
  type: string;
  chat: Chat;
  gift?: Gift;
}
export interface TransactionPartnerAffiliateProgram {
  type: string;
  sponsor_user?: User;
  commission_per_mille: number;
}
export interface TransactionPartnerFragment {
  type: string;
  withdrawal_state?: RevenueWithdrawalState;
}
export interface TransactionPartnerTelegramAds {
  type: string;
}
export interface TransactionPartnerTelegramApi {
  type: string;
  request_count: number;
}
export interface TransactionPartnerOther {
  type: string;
}
export interface StarTransaction {
  id: string;
  amount: number;
  nanostar_amount?: number;
  date: number;
  source?: TransactionPartner;
  receiver?: TransactionPartner;
}
export interface StarTransactions {
  transactions: Array<StarTransaction>;
}
export interface PassportData {
  data: Array<EncryptedPassportElement>;
  credentials: EncryptedCredentials;
}
export interface PassportFile {
  file_id: string;
  file_unique_id: string;
  file_size: number;
  file_date: number;
}
export interface EncryptedPassportElement {
  type: string;
  data?: string;
  phone_number?: string;
  email?: string;
  files?: Array<PassportFile>;
  front_side?: PassportFile;
  reverse_side?: PassportFile;
  selfie?: PassportFile;
  translation?: Array<PassportFile>;
  hash: string;
}
export interface EncryptedCredentials {
  data: string;
  hash: string;
  secret: string;
}
export type PassportElementError = PassportElementErrorDataField | PassportElementErrorFrontSide | PassportElementErrorReverseSide | PassportElementErrorSelfie | PassportElementErrorFile | PassportElementErrorFiles | PassportElementErrorTranslationFile | PassportElementErrorTranslationFiles | PassportElementErrorUnspecified;
export interface PassportElementErrorDataField {
  source: string;
  type: string;
  field_name: string;
  data_hash: string;
  message: string;
}
export interface PassportElementErrorFrontSide {
  source: string;
  type: string;
  file_hash: string;
  message: string;
}
export interface PassportElementErrorReverseSide {
  source: string;
  type: string;
  file_hash: string;
  message: string;
}
export interface PassportElementErrorSelfie {
  source: string;
  type: string;
  file_hash: string;
  message: string;
}
export interface PassportElementErrorFile {
  source: string;
  type: string;
  file_hash: string;
  message: string;
}
export interface PassportElementErrorFiles {
  source: string;
  type: string;
  file_hashes: Array<string>;
  message: string;
}
export interface PassportElementErrorTranslationFile {
  source: string;
  type: string;
  file_hash: string;
  message: string;
}
export interface PassportElementErrorTranslationFiles {
  source: string;
  type: string;
  file_hashes: Array<string>;
  message: string;
}
export interface PassportElementErrorUnspecified {
  source: string;
  type: string;
  element_hash: string;
  message: string;
}
export type CallbackGame = Record<string, unknown>;
export interface GameHighScore {
  position: number;
  user: User;
  score: number;
}
export interface InputRichMessage {
  blocks?: Array<InputRichBlock>;
  html?: string;
  markdown?: string;
  media?: Array<InputRichMessageMedia>;
  is_rtl?: boolean;
  skip_entity_detection?: boolean;
}
export type InputRichBlock = InputRichBlockParagraph | InputRichBlockSectionHeading | InputRichBlockPreformatted | InputRichBlockFooter | InputRichBlockDivider | InputRichBlockMathematicalExpression | InputRichBlockAnchor | InputRichBlockList | InputRichBlockBlockQuotation | InputRichBlockExpandableBlockQuotation | InputRichBlockPullQuotation | InputRichBlockCollage | InputRichBlockSlideshow | InputRichBlockTable | InputRichBlockDetails | InputRichBlockMap | InputRichBlockButtons | InputRichBlockAnimation | InputRichBlockAudio | InputRichBlockDocument | InputRichBlockPhoto | InputRichBlockVideo | InputRichBlockVoiceNote | InputRichBlockThinking;
export interface RichMessage {
  blocks: Array<RichBlock>;
  is_rtl?: boolean;
}
export interface InputRichMessageMedia {
  id: string;
  media: InputMediaAnimation | InputMediaAudio | InputMediaDocument | InputMediaPhoto | InputMediaVideo | InputMediaVoiceNote;
}
export interface RichMessageButton {
  text: RichText;
  style?: string;
  url?: string;
  callback_data?: string;
  web_app?: WebAppInfo;
  login_url?: LoginUrl;
  switch_inline_query?: string;
  switch_inline_query_current_chat?: string;
  switch_inline_query_chosen_chat?: SwitchInlineQueryChosenChat;
  copy_text?: CopyTextButton;
  disabled?: DisabledButton;
}
export type RichText = RichTextBold | RichTextItalic | RichTextUnderline | RichTextStrikethrough | RichTextSpoiler | RichTextDateTime | RichTextTextMention | RichTextSubscript | RichTextSuperscript | RichTextMarked | RichTextCode | RichTextCustomEmoji | RichTextMathematicalExpression | RichTextUrl | RichTextEmailAddress | RichTextPhoneNumber | RichTextBankCardNumber | RichTextTonAddress | RichTextMention | RichTextHashtag | RichTextCashtag | RichTextBotCommand | RichTextButton | RichTextAnchor | RichTextAnchorLink | RichTextReference | RichTextReferenceLink;
export interface RichTextBold {
  type: string;
  text: RichText;
}
export interface RichTextItalic {
  type: string;
  text: RichText;
}
export interface RichTextUnderline {
  type: string;
  text: RichText;
}
export interface RichTextStrikethrough {
  type: string;
  text: RichText;
}
export interface RichTextSpoiler {
  type: string;
  text: RichText;
}
export interface RichTextDateTime {
  type: string;
  text: RichText;
  unix_time: number;
  date_time_format: string;
}
export interface RichTextTextMention {
  type: string;
  text: RichText;
  user: User;
}
export interface RichTextSubscript {
  type: string;
  text: RichText;
}
export interface RichTextSuperscript {
  type: string;
  text: RichText;
}
export interface RichTextMarked {
  type: string;
  text: RichText;
}
export interface RichTextCode {
  type: string;
  text: RichText;
}
export interface RichTextCustomEmoji {
  type: string;
  custom_emoji_id: string;
  alternative_text: string;
}
export interface RichTextMathematicalExpression {
  type: string;
  expression: string;
}
export interface RichTextUrl {
  type: string;
  text: RichText;
  url: string;
}
export interface RichTextEmailAddress {
  type: string;
  text: RichText;
  email_address: string;
}
export interface RichTextPhoneNumber {
  type: string;
  text: RichText;
  phone_number: string;
}
export interface RichTextBankCardNumber {
  type: string;
  text: RichText;
  bank_card_number: string;
}
export interface RichTextTonAddress {
  type: string;
  text: RichText;
  address: string;
}
export interface RichTextMention {
  type: string;
  text: RichText;
  username: string;
}
export interface RichTextHashtag {
  type: string;
  text: RichText;
  hashtag: string;
}
export interface RichTextCashtag {
  type: string;
  text: RichText;
  cashtag: string;
}
export interface RichTextBotCommand {
  type: string;
  text: RichText;
  bot_command: string;
}
export interface RichTextButton {
  type: string;
  button: RichMessageButton;
}
export interface RichTextAnchor {
  type: string;
  name: string;
}
export interface RichTextAnchorLink {
  type: string;
  text: RichText;
  anchor_name: string;
}
export interface RichTextReference {
  type: string;
  text: RichText;
  name: string;
}
export interface RichTextReferenceLink {
  type: string;
  text: RichText;
  reference_name: string;
}
export interface RichBlockCaption {
  text: RichText;
  credit?: RichText;
}
export interface RichBlockTableCell {
  text?: RichText;
  is_header?: true;
  colspan?: number;
  rowspan?: number;
  align: string;
  valign: string;
}
export interface RichBlockListItem {
  label: string;
  blocks: Array<RichBlock>;
  has_checkbox?: true;
  is_checked?: true;
  value?: number;
  type?: string;
}
export type RichBlock = RichBlockParagraph | RichBlockSectionHeading | RichBlockPreformatted | RichBlockFooter | RichBlockDivider | RichBlockMathematicalExpression | RichBlockAnchor | RichBlockList | RichBlockBlockQuotation | RichBlockExpandableBlockQuotation | RichBlockPullQuotation | RichBlockCollage | RichBlockSlideshow | RichBlockTable | RichBlockDetails | RichBlockMap | RichBlockButtons | RichBlockAnimation | RichBlockAudio | RichBlockDocument | RichBlockPhoto | RichBlockVideo | RichBlockVoiceNote | RichBlockThinking;
export interface RichBlockParagraph {
  type: string;
  text: RichText;
}
export interface RichBlockSectionHeading {
  type: string;
  text: RichText;
  size: number;
}
export interface RichBlockPreformatted {
  type: string;
  text: RichText;
  language?: string;
}
export interface RichBlockFooter {
  type: string;
  text: RichText;
}
export interface RichBlockDivider {
  type: string;
}
export interface RichBlockMathematicalExpression {
  type: string;
  expression: string;
}
export interface RichBlockAnchor {
  type: string;
  name: string;
}
export interface RichBlockList {
  type: string;
  items: Array<RichBlockListItem>;
}
export interface RichBlockBlockQuotation {
  type: string;
  blocks: Array<RichBlock>;
  credit?: RichText;
}
export interface RichBlockExpandableBlockQuotation {
  type: string;
  blocks: Array<RichBlock>;
  credit?: RichText;
}
export interface RichBlockPullQuotation {
  type: string;
  text: RichText;
  credit?: RichText;
}
export interface RichBlockCollage {
  type: string;
  blocks: Array<RichBlock>;
  caption?: RichBlockCaption;
}
export interface RichBlockSlideshow {
  type: string;
  blocks: Array<RichBlock>;
  caption?: RichBlockCaption;
}
export interface RichBlockTable {
  type: string;
  cells: Array<Array<RichBlockTableCell>>;
  is_bordered?: true;
  is_striped?: true;
  is_compact?: true;
  caption?: RichText;
}
export interface RichBlockDetails {
  type: string;
  summary: RichText;
  blocks: Array<RichBlock>;
  is_open?: true;
}
export interface RichBlockMap {
  type: string;
  location: Location;
  zoom: number;
  width: number;
  height: number;
  caption?: RichBlockCaption;
}
export interface RichBlockButtons {
  type: string;
  buttons: Array<RichMessageButton>;
  align?: string;
}
export interface RichBlockAnimation {
  type: string;
  animation: Animation;
  has_spoiler?: true;
  caption?: RichBlockCaption;
}
export interface RichBlockAudio {
  type: string;
  audio: Audio;
  caption?: RichBlockCaption;
}
export interface RichBlockDocument {
  type: string;
  document: Document;
  caption?: RichBlockCaption;
}
export interface RichBlockPhoto {
  type: string;
  photo: Array<PhotoSize>;
  has_spoiler?: true;
  caption?: RichBlockCaption;
}
export interface RichBlockVideo {
  type: string;
  video: Video;
  has_spoiler?: true;
  caption?: RichBlockCaption;
}
export interface RichBlockVoiceNote {
  type: string;
  voice_note: Voice;
  caption?: RichBlockCaption;
}
export interface RichBlockThinking {
  type: string;
  text: RichText;
}
export interface InputRichBlockListItem {
  blocks: Array<InputRichBlock>;
  has_checkbox?: true;
  is_checked?: true;
  value?: number;
  type?: string;
}
export interface InputRichBlockParagraph {
  type: string;
  text: RichText;
}
export interface InputRichBlockSectionHeading {
  type: string;
  text: RichText;
  size: number;
}
export interface InputRichBlockPreformatted {
  type: string;
  text: RichText;
  language?: string;
}
export interface InputRichBlockFooter {
  type: string;
  text: RichText;
}
export interface InputRichBlockDivider {
  type: string;
}
export interface InputRichBlockMathematicalExpression {
  type: string;
  expression: string;
}
export interface InputRichBlockAnchor {
  type: string;
  name: string;
}
export interface InputRichBlockList {
  type: string;
  items: Array<InputRichBlockListItem>;
}
export interface InputRichBlockBlockQuotation {
  type: string;
  blocks: Array<InputRichBlock>;
  credit?: RichText;
}
export interface InputRichBlockExpandableBlockQuotation {
  type: string;
  blocks: Array<InputRichBlock>;
  credit?: RichText;
}
export interface InputRichBlockPullQuotation {
  type: string;
  text: RichText;
  credit?: RichText;
}
export interface InputRichBlockCollage {
  type: string;
  blocks: Array<InputRichBlock>;
  caption?: RichBlockCaption;
}
export interface InputRichBlockSlideshow {
  type: string;
  blocks: Array<InputRichBlock>;
  caption?: RichBlockCaption;
}
export interface InputRichBlockTable {
  type: string;
  cells: Array<Array<RichBlockTableCell>>;
  is_bordered?: true;
  is_striped?: true;
  is_compact?: true;
  caption?: RichText;
}
export interface InputRichBlockDetails {
  type: string;
  summary: RichText;
  blocks: Array<InputRichBlock>;
  is_open?: true;
}
export interface InputRichBlockMap {
  type: string;
  location: Location;
  zoom?: number;
  width?: number;
  height?: number;
  caption?: RichBlockCaption;
}
export interface InputRichBlockButtons {
  type: string;
  buttons: Array<RichMessageButton>;
  align?: string;
}
export interface InputRichBlockAnimation {
  type: string;
  animation: InputMediaAnimation;
  caption?: RichBlockCaption;
}
export interface InputRichBlockAudio {
  type: string;
  audio: InputMediaAudio;
  caption?: RichBlockCaption;
}
export interface InputRichBlockDocument {
  type: string;
  document: InputMediaDocument;
  caption?: RichBlockCaption;
}
export interface InputRichBlockPhoto {
  type: string;
  photo: InputMediaPhoto;
  caption?: RichBlockCaption;
}
export interface InputRichBlockVideo {
  type: string;
  video: InputMediaVideo;
  caption?: RichBlockCaption;
}
export interface InputRichBlockVoiceNote {
  type: string;
  voice_note: InputMediaVoiceNote;
  caption?: RichBlockCaption;
}
export interface InputRichBlockThinking {
  type: string;
  text: RichText;
}
export interface TelegramMethods {
  getFile: { params: {
    file_id: string;
  }; result: unknown };
  getUpdates: { params: {
    offset?: number;
    limit?: number;
    timeout?: number;
    allowed_updates?: Array<string>;
  }; result: unknown };
  setWebhook: { params: {
    url: string;
    certificate?: Blob;
    ip_address?: string;
    max_connections?: number;
    allowed_updates?: Array<string>;
  }; result: unknown };
  deleteWebhook: { params: {
    drop_pending_updates?: boolean;
  }; result: unknown };
  getWebhookInfo: { params: {
  }; result: unknown };
  sendPhoto: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    photo: Blob | string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    has_spoiler?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendDocument: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    document: Blob | string;
    thumbnail?: Blob | string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    disable_content_type_detection?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendAudio: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    audio: Blob | string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    duration?: number;
    performer?: string;
    title?: string;
    thumbnail?: Blob | string;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendVoice: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    voice: Blob | string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    duration?: number;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  getMe: { params: {
  }; result: unknown };
  logOut: { params: {
  }; result: unknown };
  close: { params: {
  }; result: unknown };
  sendMessage: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    text: string;
    parse_mode?: string;
    entities?: Array<MessageEntity>;
    link_preview_options?: LinkPreviewOptions;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  forwardMessage: { params: {
    chat_id: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    from_chat_id: number | string;
    video_start_timestamp?: number;
    disable_notification?: boolean;
    protect_content?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    message_id: number;
  }; result: unknown };
  forwardMessages: { params: {
    chat_id: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    from_chat_id: number | string;
    message_ids: Array<number>;
    disable_notification?: boolean;
    protect_content?: boolean;
  }; result: unknown };
  copyMessage: { params: {
    chat_id: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    from_chat_id: number | string;
    message_id: number;
    video_start_timestamp?: number;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  copyMessages: { params: {
    chat_id: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    from_chat_id: number | string;
    message_ids: Array<number>;
    disable_notification?: boolean;
    protect_content?: boolean;
    remove_caption?: boolean;
  }; result: unknown };
  sendLivePhoto: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    live_photo: Blob | string;
    photo: Blob | string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    has_spoiler?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendVideo: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    video: Blob | string;
    duration?: number;
    width?: number;
    height?: number;
    thumbnail?: Blob | string;
    cover?: Blob | string;
    start_timestamp?: number;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    has_spoiler?: boolean;
    supports_streaming?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendAnimation: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    animation: Blob | string;
    duration?: number;
    width?: number;
    height?: number;
    thumbnail?: Blob | string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    has_spoiler?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendVideoNote: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    video_note: Blob | string;
    duration?: number;
    length?: number;
    thumbnail?: Blob | string;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendWidget: { params: {
    chat_id: number | string;
    message_thread_id?: number;
    html: string;
    width?: number;
    height?: number;
    public_data?: string;
    chat_data?: string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    allow_queries?: boolean;
    is_shared?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendSharedWidget: { params: {
    chat_id: number | string;
    message_thread_id?: number;
    widget_id: string;
    chat_data?: string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendPaidMedia: { params: {
    business_connection_id?: string;
    chat_id: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    star_count: number;
    media: Array<InputPaidMedia>;
    payload?: string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendMediaGroup: { params: {
    business_connection_id?: string;
    chat_id: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    media: Array<InputMediaAudio | InputMediaDocument | InputMediaLivePhoto | InputMediaPhoto | InputMediaVideo>;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    reply_parameters?: ReplyParameters;
  }; result: unknown };
  sendLocation: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    latitude: number;
    longitude: number;
    horizontal_accuracy?: number;
    live_period?: number;
    heading?: number;
    proximity_alert_radius?: number;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendVenue: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    latitude: number;
    longitude: number;
    title: string;
    address: string;
    foursquare_id?: string;
    foursquare_type?: string;
    google_place_id?: string;
    google_place_type?: string;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendContact: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    phone_number: string;
    first_name: string;
    last_name?: string;
    vcard?: string;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendPoll: { params: {
    business_connection_id?: string;
    chat_id: number | string;
    message_thread_id?: number;
    question: string;
    question_parse_mode?: string;
    question_entities?: Array<MessageEntity>;
    options: Array<InputPollOption>;
    is_anonymous?: boolean;
    type?: string;
    allows_multiple_answers?: boolean;
    allows_revoting?: boolean;
    shuffle_options?: boolean;
    allow_adding_options?: boolean;
    hide_results_until_closes?: boolean;
    members_only?: boolean;
    country_codes?: Array<string>;
    correct_option_ids?: Array<number>;
    explanation?: string;
    explanation_parse_mode?: string;
    explanation_entities?: Array<MessageEntity>;
    explanation_media?: InputPollMedia;
    open_period?: number;
    close_date?: number;
    is_closed?: boolean;
    description?: string;
    description_parse_mode?: string;
    description_entities?: Array<MessageEntity>;
    media?: InputPollMedia;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendChecklist: { params: {
    business_connection_id: string;
    chat_id: number | string;
    checklist: InputChecklist;
    disable_notification?: boolean;
    protect_content?: boolean;
    message_effect_id?: string;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  sendDice: { params: {
    business_connection_id?: string;
    chat_id: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    emoji?: string;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  sendMessageDraft: { params: {
    chat_id: number;
    message_thread_id?: number;
    draft_id: number;
    text?: string;
    parse_mode?: string;
    entities?: Array<MessageEntity>;
    can_stop?: boolean;
    keep_on_stop?: boolean;
  }; result: unknown };
  sendChatAction: { params: {
    business_connection_id?: string;
    chat_id: number | string;
    message_thread_id?: number;
    action: string;
  }; result: unknown };
  setMessageReaction: { params: {
    chat_id: number | string;
    message_id: number;
    reaction?: Array<ReactionType>;
    is_big?: boolean;
  }; result: unknown };
  getUserProfilePhotos: { params: {
    user_id: number;
    offset?: number;
    limit?: number;
  }; result: unknown };
  getUserProfileAudios: { params: {
    user_id: number;
    offset?: number;
    limit?: number;
  }; result: unknown };
  setUserEmojiStatus: { params: {
    user_id: number;
    emoji_status_custom_emoji_id?: string;
    emoji_status_expiration_date?: number;
  }; result: unknown };
  banChatMember: { params: {
    chat_id: number | string;
    user_id: number;
    until_date?: number;
    revoke_messages?: boolean;
  }; result: unknown };
  unbanChatMember: { params: {
    chat_id: number | string;
    user_id: number;
    only_if_banned?: boolean;
  }; result: unknown };
  restrictChatMember: { params: {
    chat_id: number | string;
    user_id: number;
    permissions: ChatPermissions;
    use_independent_chat_permissions?: boolean;
    until_date?: number;
  }; result: unknown };
  promoteChatMember: { params: {
    chat_id: number | string;
    user_id: number;
    is_anonymous?: boolean;
    can_manage_chat?: boolean;
    can_delete_messages?: boolean;
    can_manage_video_chats?: boolean;
    can_restrict_members?: boolean;
    can_promote_members?: boolean;
    can_change_info?: boolean;
    can_invite_users?: boolean;
    can_post_stories?: boolean;
    can_edit_stories?: boolean;
    can_delete_stories?: boolean;
    can_post_messages?: boolean;
    can_edit_messages?: boolean;
    can_pin_messages?: boolean;
    can_manage_topics?: boolean;
    can_manage_direct_messages?: boolean;
    can_manage_tags?: boolean;
    can_send_welcome_messages?: boolean;
  }; result: unknown };
  setChatAdministratorCustomTitle: { params: {
    chat_id: number | string;
    user_id: number;
    custom_title: string;
  }; result: unknown };
  setChatMemberTag: { params: {
    chat_id: number | string;
    user_id: number;
    tag?: string;
  }; result: unknown };
  banChatSenderChat: { params: {
    chat_id: number | string;
    sender_chat_id: number;
  }; result: unknown };
  unbanChatSenderChat: { params: {
    chat_id: number | string;
    sender_chat_id: number;
  }; result: unknown };
  setChatPermissions: { params: {
    chat_id: number | string;
    permissions: ChatPermissions;
    use_independent_chat_permissions?: boolean;
  }; result: unknown };
  exportChatInviteLink: { params: {
    chat_id: number | string;
  }; result: unknown };
  createChatInviteLink: { params: {
    chat_id: number | string;
    name?: string;
    expire_date?: number;
    member_limit?: number;
    creates_join_request?: boolean;
  }; result: unknown };
  editChatInviteLink: { params: {
    chat_id: number | string;
    invite_link: string;
    name?: string;
    expire_date?: number;
    member_limit?: number;
    creates_join_request?: boolean;
  }; result: unknown };
  createChatSubscriptionInviteLink: { params: {
    chat_id: number | string;
    name?: string;
    subscription_period: number;
    subscription_price: number;
  }; result: unknown };
  editChatSubscriptionInviteLink: { params: {
    chat_id: number | string;
    invite_link: string;
    name?: string;
  }; result: unknown };
  revokeChatInviteLink: { params: {
    chat_id: number | string;
    invite_link: string;
  }; result: unknown };
  approveChatJoinRequest: { params: {
    chat_id: number | string;
    user_id: number;
  }; result: unknown };
  declineChatJoinRequest: { params: {
    chat_id: number | string;
    user_id: number;
  }; result: unknown };
  answerChatJoinRequestQuery: { params: {
    chat_join_request_query_id: string;
    result: string;
  }; result: unknown };
  sendChatJoinRequestWebApp: { params: {
    chat_join_request_query_id: string;
    web_app_url: string;
  }; result: unknown };
  setChatPhoto: { params: {
    chat_id: number | string;
    photo: Blob;
  }; result: unknown };
  deleteChatPhoto: { params: {
    chat_id: number | string;
  }; result: unknown };
  setChatTitle: { params: {
    chat_id: number | string;
    title: string;
  }; result: unknown };
  setChatDescription: { params: {
    chat_id: number | string;
    description?: string;
  }; result: unknown };
  pinChatMessage: { params: {
    business_connection_id?: string;
    chat_id: number | string;
    message_id: number;
    disable_notification?: boolean;
  }; result: unknown };
  unpinChatMessage: { params: {
    business_connection_id?: string;
    chat_id: number | string;
    message_id?: number;
  }; result: unknown };
  unpinAllChatMessages: { params: {
    chat_id: number | string;
  }; result: unknown };
  leaveChat: { params: {
    chat_id: number | string;
  }; result: unknown };
  getChat: { params: {
    chat_id: number | string;
  }; result: unknown };
  getChatAdministrators: { params: {
    chat_id: number | string;
    return_bots?: boolean;
  }; result: unknown };
  getChatMemberCount: { params: {
    chat_id: number | string;
  }; result: unknown };
  getChatMember: { params: {
    chat_id: number | string;
    user_id: number;
  }; result: unknown };
  getChatShareThemeBackdrops: { params: {
  }; result: unknown };
  getUserPersonalChatMessages: { params: {
    user_id: number;
    limit: number;
  }; result: unknown };
  setChatStickerSet: { params: {
    chat_id: number | string;
    sticker_set_name: string;
  }; result: unknown };
  deleteChatStickerSet: { params: {
    chat_id: number | string;
  }; result: unknown };
  getForumTopicIconStickers: { params: {
  }; result: unknown };
  createForumTopic: { params: {
    chat_id: number | string;
    name: string;
    icon_color?: number;
    icon_custom_emoji_id?: string;
  }; result: unknown };
  editForumTopic: { params: {
    chat_id: number | string;
    message_thread_id: number;
    name?: string;
    icon_custom_emoji_id?: string;
  }; result: unknown };
  closeForumTopic: { params: {
    chat_id: number | string;
    message_thread_id: number;
  }; result: unknown };
  reopenForumTopic: { params: {
    chat_id: number | string;
    message_thread_id: number;
  }; result: unknown };
  deleteForumTopic: { params: {
    chat_id: number | string;
    message_thread_id: number;
  }; result: unknown };
  unpinAllForumTopicMessages: { params: {
    chat_id: number | string;
    message_thread_id: number;
  }; result: unknown };
  editGeneralForumTopic: { params: {
    chat_id: number | string;
    name: string;
  }; result: unknown };
  closeGeneralForumTopic: { params: {
    chat_id: number | string;
  }; result: unknown };
  reopenGeneralForumTopic: { params: {
    chat_id: number | string;
  }; result: unknown };
  hideGeneralForumTopic: { params: {
    chat_id: number | string;
  }; result: unknown };
  unhideGeneralForumTopic: { params: {
    chat_id: number | string;
  }; result: unknown };
  unpinAllGeneralForumTopicMessages: { params: {
    chat_id: number | string;
  }; result: unknown };
  answerCallbackQuery: { params: {
    callback_query_id: string;
    text?: string;
    show_alert?: boolean;
    url?: string;
  }; result: unknown };
  answerWidgetQuery: { params: {
    widget_query_id: string;
    data?: string;
  }; result: unknown };
  answerGuestQuery: { params: {
    guest_query_id: string;
    result: InlineQueryResult;
  }; result: unknown };
  getUserChatBoosts: { params: {
    chat_id: number | string;
    user_id: number;
  }; result: unknown };
  getBusinessConnection: { params: {
    business_connection_id: string;
  }; result: unknown };
  getManagedBotToken: { params: {
    user_id: number;
  }; result: unknown };
  replaceManagedBotToken: { params: {
    user_id: number;
  }; result: unknown };
  getManagedBotAccessSettings: { params: {
    user_id: number;
  }; result: unknown };
  setManagedBotAccessSettings: { params: {
    user_id: number;
    is_access_restricted: boolean;
    added_user_ids?: Array<number>;
  }; result: unknown };
  setMySettings: { params: {
    supports_inline_queries?: boolean;
    inline_query_placeholder?: string;
    needs_inline_query_location?: boolean;
    inline_feedback_share_denominator?: number;
    can_join_groups?: boolean;
    can_read_all_group_messages?: boolean;
    can_connect_to_business?: boolean;
    can_manage_bots?: boolean;
    supports_guest_queries?: boolean;
    supports_join_request_queries?: boolean;
    has_topics_enabled?: boolean;
    allows_users_to_create_topics?: boolean;
    has_topic_sidebar?: boolean;
    can_communicate_with_bots?: boolean;
    callback_query_mode?: string;
  }; result: unknown };
  setMyCommands: { params: {
    commands: Array<BotCommand>;
    scope?: BotCommandScope;
    language_code?: string;
  }; result: unknown };
  deleteMyCommands: { params: {
    scope?: BotCommandScope;
    language_code?: string;
  }; result: unknown };
  getMyCommands: { params: {
    scope?: BotCommandScope;
    language_code?: string;
  }; result: unknown };
  setMyName: { params: {
    name?: string;
    language_code?: string;
  }; result: unknown };
  getMyName: { params: {
    language_code?: string;
  }; result: unknown };
  setMyDescription: { params: {
    description?: string;
    language_code?: string;
  }; result: unknown };
  getMyDescription: { params: {
    language_code?: string;
  }; result: unknown };
  setMyShortDescription: { params: {
    short_description?: string;
    language_code?: string;
  }; result: unknown };
  getMyShortDescription: { params: {
    language_code?: string;
  }; result: unknown };
  setMyProfilePhoto: { params: {
    photo: InputProfilePhoto;
  }; result: unknown };
  removeMyProfilePhoto: { params: {
  }; result: unknown };
  setChatMenuButton: { params: {
    chat_id?: number;
    menu_button?: MenuButton;
  }; result: unknown };
  getChatMenuButton: { params: {
    chat_id?: number;
  }; result: unknown };
  setMyDefaultAdministratorRights: { params: {
    rights?: ChatAdministratorRights;
    for_channels?: boolean;
  }; result: unknown };
  getMyDefaultAdministratorRights: { params: {
    for_channels?: boolean;
  }; result: unknown };
  getAvailableGifts: { params: {
  }; result: unknown };
  sendGift: { params: {
    user_id?: number;
    chat_id?: number | string;
    gift_id: string;
    pay_for_upgrade?: boolean;
    text?: string;
    text_parse_mode?: string;
    text_entities?: Array<MessageEntity>;
  }; result: unknown };
  giftPremiumSubscription: { params: {
    user_id: number;
    month_count: number;
    star_count: number;
    text?: string;
    text_parse_mode?: string;
    text_entities?: Array<MessageEntity>;
  }; result: unknown };
  verifyUser: { params: {
    user_id: number;
    custom_description?: string;
    custom_description_parse_mode?: string;
    custom_description_entities?: Array<MessageEntity>;
  }; result: unknown };
  verifyChat: { params: {
    chat_id: number | string;
    custom_description?: string;
    custom_description_parse_mode?: string;
    custom_description_entities?: Array<MessageEntity>;
  }; result: unknown };
  removeUserVerification: { params: {
    user_id: number;
  }; result: unknown };
  removeChatVerification: { params: {
    chat_id: number | string;
  }; result: unknown };
  readBusinessMessage: { params: {
    business_connection_id: string;
    chat_id: number;
    message_id: number;
  }; result: unknown };
  deleteBusinessMessages: { params: {
    business_connection_id: string;
    message_ids: Array<number>;
  }; result: unknown };
  setBusinessAccountName: { params: {
    business_connection_id: string;
    first_name: string;
    last_name?: string;
  }; result: unknown };
  setBusinessAccountUsername: { params: {
    business_connection_id: string;
    username?: string;
  }; result: unknown };
  setBusinessAccountBio: { params: {
    business_connection_id: string;
    bio?: string;
  }; result: unknown };
  setBusinessAccountProfilePhoto: { params: {
    business_connection_id: string;
    photo: InputProfilePhoto;
    is_public?: boolean;
  }; result: unknown };
  removeBusinessAccountProfilePhoto: { params: {
    business_connection_id: string;
    is_public?: boolean;
  }; result: unknown };
  setBusinessAccountGiftSettings: { params: {
    business_connection_id: string;
    show_gift_button: boolean;
    accepted_gift_types: AcceptedGiftTypes;
  }; result: unknown };
  getBusinessAccountStarBalance: { params: {
    business_connection_id: string;
  }; result: unknown };
  transferBusinessAccountStars: { params: {
    business_connection_id: string;
    star_count: number;
  }; result: unknown };
  getBusinessAccountGifts: { params: {
    business_connection_id: string;
    exclude_unsaved?: boolean;
    exclude_saved?: boolean;
    exclude_unlimited?: boolean;
    exclude_limited_upgradable?: boolean;
    exclude_limited_non_upgradable?: boolean;
    exclude_unique?: boolean;
    exclude_from_blockchain?: boolean;
    sort_by_price?: boolean;
    offset?: string;
    limit?: number;
  }; result: unknown };
  getUserGifts: { params: {
    user_id: number;
    exclude_unlimited?: boolean;
    exclude_limited_upgradable?: boolean;
    exclude_limited_non_upgradable?: boolean;
    exclude_from_blockchain?: boolean;
    exclude_unique?: boolean;
    sort_by_price?: boolean;
    offset?: string;
    limit?: number;
  }; result: unknown };
  getChatGifts: { params: {
    chat_id: number | string;
    exclude_unsaved?: boolean;
    exclude_saved?: boolean;
    exclude_unlimited?: boolean;
    exclude_limited_upgradable?: boolean;
    exclude_limited_non_upgradable?: boolean;
    exclude_from_blockchain?: boolean;
    exclude_unique?: boolean;
    sort_by_price?: boolean;
    offset?: string;
    limit?: number;
  }; result: unknown };
  getUniqueGift: { params: {
    name: string;
  }; result: unknown };
  convertGiftToStars: { params: {
    business_connection_id: string;
    owned_gift_id: string;
  }; result: unknown };
  upgradeGift: { params: {
    business_connection_id: string;
    owned_gift_id: string;
    keep_original_details?: boolean;
    star_count?: number;
  }; result: unknown };
  transferGift: { params: {
    business_connection_id: string;
    owned_gift_id: string;
    new_owner_chat_id: number;
    star_count?: number;
  }; result: unknown };
  deleteBusinessAccountGift: { params: {
    business_connection_id: string;
    owned_gift_id: string;
  }; result: unknown };
  postStory: { params: {
    business_connection_id: string;
    content: InputStoryContent;
    active_period: number;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    areas?: Array<StoryArea>;
    post_to_chat_page?: boolean;
    protect_content?: boolean;
  }; result: unknown };
  repostStory: { params: {
    business_connection_id: string;
    from_chat_id: number;
    from_story_id: number;
    active_period: number;
    post_to_chat_page?: boolean;
    protect_content?: boolean;
  }; result: unknown };
  editStory: { params: {
    business_connection_id: string;
    story_id: number;
    content: InputStoryContent;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    areas?: Array<StoryArea>;
  }; result: unknown };
  deleteStory: { params: {
    business_connection_id: string;
    story_id: number;
  }; result: unknown };
  answerWebAppQuery: { params: {
    web_app_query_id: string;
    result: InlineQueryResult;
  }; result: unknown };
  savePreparedInlineMessage: { params: {
    user_id: number;
    result: InlineQueryResult;
    allow_user_chats?: boolean;
    allow_bot_chats?: boolean;
    allow_group_chats?: boolean;
    allow_channel_chats?: boolean;
  }; result: unknown };
  savePreparedKeyboardButton: { params: {
    user_id: number;
    button: KeyboardButton;
  }; result: unknown };
  editMessageText: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_id?: number;
    inline_message_id?: string;
    text?: string;
    parse_mode?: string;
    entities?: Array<MessageEntity>;
    link_preview_options?: LinkPreviewOptions;
    rich_message?: InputRichMessage;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  editMessageCaption: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_id?: number;
    inline_message_id?: string;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  editMessageMedia: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_id?: number;
    inline_message_id?: string;
    media: InputMedia;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  editMessageLiveLocation: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_id?: number;
    inline_message_id?: string;
    latitude: number;
    longitude: number;
    live_period?: number;
    horizontal_accuracy?: number;
    heading?: number;
    proximity_alert_radius?: number;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  stopMessageLiveLocation: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_id?: number;
    inline_message_id?: string;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  editMessageChecklist: { params: {
    business_connection_id: string;
    chat_id: number | string;
    message_id: number;
    checklist: InputChecklist;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  editMessageWidgetData: { params: {
    chat_id?: number | string;
    message_id?: number;
    inline_message_id?: string;
    public_data?: string;
    chat_data?: string;
  }; result: unknown };
  editSharedWidgetData: { params: {
    widget_id: string;
    public_data: string;
    cache_time?: number;
  }; result: unknown };
  editMessageReplyMarkup: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_id?: number;
    inline_message_id?: string;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  stopPoll: { params: {
    business_connection_id?: string;
    chat_id: number | string;
    message_id: number;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  editEphemeralMessageText: { params: {
    chat_id: number | string;
    receiver_user_id: number;
    ephemeral_message_id: number;
    text?: string;
    parse_mode?: string;
    entities?: Array<MessageEntity>;
    rich_message?: InputRichMessage;
    link_preview_options?: LinkPreviewOptions;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  editEphemeralMessageMedia: { params: {
    chat_id: number | string;
    receiver_user_id: number;
    ephemeral_message_id: number;
    media: InputMedia;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  editEphemeralMessageCaption: { params: {
    chat_id: number | string;
    receiver_user_id: number;
    ephemeral_message_id: number;
    caption?: string;
    parse_mode?: string;
    caption_entities?: Array<MessageEntity>;
    show_caption_above_media?: boolean;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  editEphemeralMessageReplyMarkup: { params: {
    chat_id: number | string;
    receiver_user_id: number;
    ephemeral_message_id: number;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  approveSuggestedPost: { params: {
    chat_id: number;
    message_id: number;
    send_date?: number;
  }; result: unknown };
  declineSuggestedPost: { params: {
    chat_id: number;
    message_id: number;
    comment?: string;
  }; result: unknown };
  deleteMessage: { params: {
    chat_id: number | string;
    message_id: number;
  }; result: unknown };
  deleteMessages: { params: {
    chat_id: number | string;
    message_ids: Array<number>;
  }; result: unknown };
  deleteEphemeralMessage: { params: {
    chat_id: number | string;
    receiver_user_id: number;
    ephemeral_message_id: number;
  }; result: unknown };
  deleteMessageReaction: { params: {
    chat_id: number | string;
    message_id: number;
    user_id?: number;
    actor_chat_id?: number;
  }; result: unknown };
  deleteAllMessageReactions: { params: {
    chat_id: number | string;
    user_id?: number;
    actor_chat_id?: number;
  }; result: unknown };
  sendSticker: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    sticker: Blob | string;
    emoji?: string;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
  getStickerSet: { params: {
    name: string;
  }; result: unknown };
  getCustomEmojiStickers: { params: {
    custom_emoji_ids: Array<string>;
  }; result: unknown };
  uploadStickerFile: { params: {
    user_id: number;
    sticker: Blob;
    sticker_format: string;
  }; result: unknown };
  createNewStickerSet: { params: {
    user_id: number;
    name: string;
    title: string;
    stickers: Array<InputSticker>;
    sticker_type?: string;
    needs_repainting?: boolean;
  }; result: unknown };
  addStickerToSet: { params: {
    user_id: number;
    name: string;
    sticker: InputSticker;
  }; result: unknown };
  setStickerPositionInSet: { params: {
    sticker: string;
    position: number;
  }; result: unknown };
  deleteStickerFromSet: { params: {
    sticker: string;
  }; result: unknown };
  replaceStickerInSet: { params: {
    user_id: number;
    name: string;
    old_sticker: string;
    sticker: InputSticker;
  }; result: unknown };
  setStickerEmojiList: { params: {
    sticker: string;
    emoji_list: Array<string>;
  }; result: unknown };
  setStickerKeywords: { params: {
    sticker: string;
    keywords?: Array<string>;
  }; result: unknown };
  setStickerMaskPosition: { params: {
    sticker: string;
    mask_position?: MaskPosition;
  }; result: unknown };
  setStickerSetTitle: { params: {
    name: string;
    title: string;
  }; result: unknown };
  setStickerSetThumbnail: { params: {
    name: string;
    user_id: number;
    thumbnail?: Blob | string;
    format: string;
  }; result: unknown };
  setCustomEmojiStickerSetThumbnail: { params: {
    name: string;
    custom_emoji_id?: string;
  }; result: unknown };
  deleteStickerSet: { params: {
    name: string;
  }; result: unknown };
  answerInlineQuery: { params: {
    inline_query_id: string;
    results: Array<InlineQueryResult>;
    cache_time?: number;
    is_personal?: boolean;
    next_offset?: string;
    button?: InlineQueryResultsButton;
  }; result: unknown };
  sendInvoice: { params: {
    chat_id: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    title: string;
    description: string;
    payload: string;
    provider_token?: string;
    currency: string;
    prices: Array<LabeledPrice>;
    max_tip_amount?: number;
    suggested_tip_amounts?: Array<number>;
    start_parameter?: string;
    provider_data?: string;
    photo_url?: string;
    photo_size?: number;
    photo_width?: number;
    photo_height?: number;
    need_name?: boolean;
    need_phone_number?: boolean;
    need_email?: boolean;
    need_shipping_address?: boolean;
    send_phone_number_to_provider?: boolean;
    send_email_to_provider?: boolean;
    is_flexible?: boolean;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  createInvoiceLink: { params: {
    business_connection_id?: string;
    title: string;
    description: string;
    payload: string;
    provider_token?: string;
    currency: string;
    prices: Array<LabeledPrice>;
    subscription_period?: number;
    max_tip_amount?: number;
    suggested_tip_amounts?: Array<number>;
    provider_data?: string;
    photo_url?: string;
    photo_size?: number;
    photo_width?: number;
    photo_height?: number;
    need_name?: boolean;
    need_phone_number?: boolean;
    need_email?: boolean;
    need_shipping_address?: boolean;
    send_phone_number_to_provider?: boolean;
    send_email_to_provider?: boolean;
    is_flexible?: boolean;
  }; result: unknown };
  answerShippingQuery: { params: {
    shipping_query_id: string;
    ok: boolean;
    shipping_options?: Array<ShippingOption>;
    error_message?: string;
  }; result: unknown };
  answerPreCheckoutQuery: { params: {
    pre_checkout_query_id: string;
    ok: boolean;
    error_message?: string;
  }; result: unknown };
  getMyStarBalance: { params: {
  }; result: unknown };
  getStarTransactions: { params: {
    offset?: number;
    limit?: number;
  }; result: unknown };
  refundStarPayment: { params: {
    user_id: number;
    telegram_payment_charge_id: string;
  }; result: unknown };
  editUserStarSubscription: { params: {
    user_id: number;
    telegram_payment_charge_id: string;
    is_canceled: boolean;
  }; result: unknown };
  setPassportDataErrors: { params: {
    user_id: number;
    errors: Array<PassportElementError>;
  }; result: unknown };
  sendGame: { params: {
    business_connection_id?: string;
    chat_id: number | string;
    message_thread_id?: number;
    game_short_name: string;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup;
  }; result: unknown };
  setGameScore: { params: {
    user_id: number;
    score: number;
    force?: boolean;
    disable_edit_message?: boolean;
    chat_id?: number;
    message_id?: number;
    inline_message_id?: string;
  }; result: unknown };
  getGameHighScores: { params: {
    user_id: number;
    chat_id?: number;
    message_id?: number;
    inline_message_id?: string;
  }; result: unknown };
  sendRichMessageDraft: { params: {
    chat_id: number;
    message_thread_id?: number;
    draft_id: number;
    rich_message: InputRichMessage;
    can_stop?: boolean;
    keep_on_stop?: boolean;
  }; result: unknown };
  sendRichMessage: { params: {
    business_connection_id?: string;
    chat_id?: number | string;
    message_thread_id?: number;
    direct_messages_topic_id?: number;
    ephemeral_message_parameters?: EphemeralMessageParameters;
    rich_message: InputRichMessage;
    disable_notification?: boolean;
    protect_content?: boolean;
    allow_paid_broadcast?: boolean;
    message_effect_id?: string;
    suggested_post_parameters?: SuggestedPostParameters;
    reply_parameters?: ReplyParameters;
    reply_markup?: InlineKeyboardMarkup | ReplyKeyboardMarkup | ReplyKeyboardRemove | ForceReply;
  }; result: unknown };
}
