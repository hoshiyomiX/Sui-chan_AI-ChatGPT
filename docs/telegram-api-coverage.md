# Telegram API coverage

Snapshot: Bot API 10.5; retrieved 2026-12-13T00:46:18.720Z.

All listed methods are available through the trusted server-side `Telegram.call` boundary. Parameters are structural TypeScript contracts; semantic limits and conditional requirements remain defined by the linked official documentation. Results are currently `unknown` and must be narrowed by consumers.

Contract availability is not an implemented product workflow or evidence of live server acceptance. All methods use the shared JSON/multipart transport; only representative methods have request contract tests. Specialized events require explicit server-side handlers and are disabled by default. No dynamic method proxy is exposed to Telegram users.

| Method | Family | Contract | Product/live verification |
| --- | --- | --- | --- |
| [getFile](https://core.telegram.org/bots/api/methods/getfile.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getUpdates](https://core.telegram.org/bots/api/methods/getupdates.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setWebhook](https://core.telegram.org/bots/api/methods/setwebhook.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteWebhook](https://core.telegram.org/bots/api/methods/deletewebhook.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getWebhookInfo](https://core.telegram.org/bots/api/methods/getwebhookinfo.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendPhoto](https://core.telegram.org/bots/api/methods/sendphoto.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendDocument](https://core.telegram.org/bots/api/methods/senddocument.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendAudio](https://core.telegram.org/bots/api/methods/sendaudio.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendVoice](https://core.telegram.org/bots/api/methods/sendvoice.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getMe](https://core.telegram.org/bots/api/methods/getme.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [logOut](https://core.telegram.org/bots/api/methods/logout.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [close](https://core.telegram.org/bots/api/methods/close.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendMessage](https://core.telegram.org/bots/api/methods/sendmessage.md) | core | typed params, shared transport | existing integration; new routing needs staging |
| [forwardMessage](https://core.telegram.org/bots/api/methods/forwardmessage.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [forwardMessages](https://core.telegram.org/bots/api/methods/forwardmessages.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [copyMessage](https://core.telegram.org/bots/api/methods/copymessage.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [copyMessages](https://core.telegram.org/bots/api/methods/copymessages.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendLivePhoto](https://core.telegram.org/bots/api/methods/sendlivephoto.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendVideo](https://core.telegram.org/bots/api/methods/sendvideo.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendAnimation](https://core.telegram.org/bots/api/methods/sendanimation.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendVideoNote](https://core.telegram.org/bots/api/methods/sendvideonote.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendWidget](https://core.telegram.org/bots/api/methods/sendwidget.md) | miniapps | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendSharedWidget](https://core.telegram.org/bots/api/methods/sendsharedwidget.md) | miniapps | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendPaidMedia](https://core.telegram.org/bots/api/methods/sendpaidmedia.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendMediaGroup](https://core.telegram.org/bots/api/methods/sendmediagroup.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendLocation](https://core.telegram.org/bots/api/methods/sendlocation.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendVenue](https://core.telegram.org/bots/api/methods/sendvenue.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendContact](https://core.telegram.org/bots/api/methods/sendcontact.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendPoll](https://core.telegram.org/bots/api/methods/sendpoll.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendChecklist](https://core.telegram.org/bots/api/methods/sendchecklist.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendDice](https://core.telegram.org/bots/api/methods/senddice.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendMessageDraft](https://core.telegram.org/bots/api/methods/sendmessagedraft.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendChatAction](https://core.telegram.org/bots/api/methods/sendchataction.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setMessageReaction](https://core.telegram.org/bots/api/methods/setmessagereaction.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getUserProfilePhotos](https://core.telegram.org/bots/api/methods/getuserprofilephotos.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getUserProfileAudios](https://core.telegram.org/bots/api/methods/getuserprofileaudios.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setUserEmojiStatus](https://core.telegram.org/bots/api/methods/setuseremojistatus.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [banChatMember](https://core.telegram.org/bots/api/methods/banchatmember.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [unbanChatMember](https://core.telegram.org/bots/api/methods/unbanchatmember.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [restrictChatMember](https://core.telegram.org/bots/api/methods/restrictchatmember.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [promoteChatMember](https://core.telegram.org/bots/api/methods/promotechatmember.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setChatAdministratorCustomTitle](https://core.telegram.org/bots/api/methods/setchatadministratorcustomtitle.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setChatMemberTag](https://core.telegram.org/bots/api/methods/setchatmembertag.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [banChatSenderChat](https://core.telegram.org/bots/api/methods/banchatsenderchat.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [unbanChatSenderChat](https://core.telegram.org/bots/api/methods/unbanchatsenderchat.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setChatPermissions](https://core.telegram.org/bots/api/methods/setchatpermissions.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [exportChatInviteLink](https://core.telegram.org/bots/api/methods/exportchatinvitelink.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [createChatInviteLink](https://core.telegram.org/bots/api/methods/createchatinvitelink.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editChatInviteLink](https://core.telegram.org/bots/api/methods/editchatinvitelink.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [createChatSubscriptionInviteLink](https://core.telegram.org/bots/api/methods/createchatsubscriptioninvitelink.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editChatSubscriptionInviteLink](https://core.telegram.org/bots/api/methods/editchatsubscriptioninvitelink.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [revokeChatInviteLink](https://core.telegram.org/bots/api/methods/revokechatinvitelink.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [approveChatJoinRequest](https://core.telegram.org/bots/api/methods/approvechatjoinrequest.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [declineChatJoinRequest](https://core.telegram.org/bots/api/methods/declinechatjoinrequest.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [answerChatJoinRequestQuery](https://core.telegram.org/bots/api/methods/answerchatjoinrequestquery.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendChatJoinRequestWebApp](https://core.telegram.org/bots/api/methods/sendchatjoinrequestwebapp.md) | miniapps | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setChatPhoto](https://core.telegram.org/bots/api/methods/setchatphoto.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteChatPhoto](https://core.telegram.org/bots/api/methods/deletechatphoto.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setChatTitle](https://core.telegram.org/bots/api/methods/setchattitle.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setChatDescription](https://core.telegram.org/bots/api/methods/setchatdescription.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [pinChatMessage](https://core.telegram.org/bots/api/methods/pinchatmessage.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [unpinChatMessage](https://core.telegram.org/bots/api/methods/unpinchatmessage.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [unpinAllChatMessages](https://core.telegram.org/bots/api/methods/unpinallchatmessages.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [leaveChat](https://core.telegram.org/bots/api/methods/leavechat.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getChat](https://core.telegram.org/bots/api/methods/getchat.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getChatAdministrators](https://core.telegram.org/bots/api/methods/getchatadministrators.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getChatMemberCount](https://core.telegram.org/bots/api/methods/getchatmembercount.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getChatMember](https://core.telegram.org/bots/api/methods/getchatmember.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getChatShareThemeBackdrops](https://core.telegram.org/bots/api/methods/getchatsharethemebackdrops.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getUserPersonalChatMessages](https://core.telegram.org/bots/api/methods/getuserpersonalchatmessages.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setChatStickerSet](https://core.telegram.org/bots/api/methods/setchatstickerset.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteChatStickerSet](https://core.telegram.org/bots/api/methods/deletechatstickerset.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getForumTopicIconStickers](https://core.telegram.org/bots/api/methods/getforumtopiciconstickers.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [createForumTopic](https://core.telegram.org/bots/api/methods/createforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editForumTopic](https://core.telegram.org/bots/api/methods/editforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [closeForumTopic](https://core.telegram.org/bots/api/methods/closeforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [reopenForumTopic](https://core.telegram.org/bots/api/methods/reopenforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteForumTopic](https://core.telegram.org/bots/api/methods/deleteforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [unpinAllForumTopicMessages](https://core.telegram.org/bots/api/methods/unpinallforumtopicmessages.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editGeneralForumTopic](https://core.telegram.org/bots/api/methods/editgeneralforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [closeGeneralForumTopic](https://core.telegram.org/bots/api/methods/closegeneralforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [reopenGeneralForumTopic](https://core.telegram.org/bots/api/methods/reopengeneralforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [hideGeneralForumTopic](https://core.telegram.org/bots/api/methods/hidegeneralforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [unhideGeneralForumTopic](https://core.telegram.org/bots/api/methods/unhidegeneralforumtopic.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [unpinAllGeneralForumTopicMessages](https://core.telegram.org/bots/api/methods/unpinallgeneralforumtopicmessages.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [answerCallbackQuery](https://core.telegram.org/bots/api/methods/answercallbackquery.md) | core | typed params, shared transport | existing integration; new routing needs staging |
| [answerWidgetQuery](https://core.telegram.org/bots/api/methods/answerwidgetquery.md) | miniapps | typed params, shared transport | integration boundary; workflow/live validation pending |
| [answerGuestQuery](https://core.telegram.org/bots/api/methods/answerguestquery.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getUserChatBoosts](https://core.telegram.org/bots/api/methods/getuserchatboosts.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getBusinessConnection](https://core.telegram.org/bots/api/methods/getbusinessconnection.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getManagedBotToken](https://core.telegram.org/bots/api/methods/getmanagedbottoken.md) | managed-bots | typed params, shared transport | integration boundary; workflow/live validation pending |
| [replaceManagedBotToken](https://core.telegram.org/bots/api/methods/replacemanagedbottoken.md) | managed-bots | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getManagedBotAccessSettings](https://core.telegram.org/bots/api/methods/getmanagedbotaccesssettings.md) | managed-bots | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setManagedBotAccessSettings](https://core.telegram.org/bots/api/methods/setmanagedbotaccesssettings.md) | managed-bots | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setMySettings](https://core.telegram.org/bots/api/methods/setmysettings.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setMyCommands](https://core.telegram.org/bots/api/methods/setmycommands.md) | core | typed params, shared transport | existing integration; new routing needs staging |
| [deleteMyCommands](https://core.telegram.org/bots/api/methods/deletemycommands.md) | core | typed params, shared transport | existing integration; new routing needs staging |
| [getMyCommands](https://core.telegram.org/bots/api/methods/getmycommands.md) | core | typed params, shared transport | existing integration; new routing needs staging |
| [setMyName](https://core.telegram.org/bots/api/methods/setmyname.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getMyName](https://core.telegram.org/bots/api/methods/getmyname.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setMyDescription](https://core.telegram.org/bots/api/methods/setmydescription.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getMyDescription](https://core.telegram.org/bots/api/methods/getmydescription.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setMyShortDescription](https://core.telegram.org/bots/api/methods/setmyshortdescription.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getMyShortDescription](https://core.telegram.org/bots/api/methods/getmyshortdescription.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setMyProfilePhoto](https://core.telegram.org/bots/api/methods/setmyprofilephoto.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [removeMyProfilePhoto](https://core.telegram.org/bots/api/methods/removemyprofilephoto.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setChatMenuButton](https://core.telegram.org/bots/api/methods/setchatmenubutton.md) | miniapps | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getChatMenuButton](https://core.telegram.org/bots/api/methods/getchatmenubutton.md) | miniapps | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setMyDefaultAdministratorRights](https://core.telegram.org/bots/api/methods/setmydefaultadministratorrights.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getMyDefaultAdministratorRights](https://core.telegram.org/bots/api/methods/getmydefaultadministratorrights.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getAvailableGifts](https://core.telegram.org/bots/api/methods/getavailablegifts.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendGift](https://core.telegram.org/bots/api/methods/sendgift.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [giftPremiumSubscription](https://core.telegram.org/bots/api/methods/giftpremiumsubscription.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [verifyUser](https://core.telegram.org/bots/api/methods/verifyuser.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [verifyChat](https://core.telegram.org/bots/api/methods/verifychat.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [removeUserVerification](https://core.telegram.org/bots/api/methods/removeuserverification.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [removeChatVerification](https://core.telegram.org/bots/api/methods/removechatverification.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [readBusinessMessage](https://core.telegram.org/bots/api/methods/readbusinessmessage.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteBusinessMessages](https://core.telegram.org/bots/api/methods/deletebusinessmessages.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setBusinessAccountName](https://core.telegram.org/bots/api/methods/setbusinessaccountname.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setBusinessAccountUsername](https://core.telegram.org/bots/api/methods/setbusinessaccountusername.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setBusinessAccountBio](https://core.telegram.org/bots/api/methods/setbusinessaccountbio.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setBusinessAccountProfilePhoto](https://core.telegram.org/bots/api/methods/setbusinessaccountprofilephoto.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [removeBusinessAccountProfilePhoto](https://core.telegram.org/bots/api/methods/removebusinessaccountprofilephoto.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setBusinessAccountGiftSettings](https://core.telegram.org/bots/api/methods/setbusinessaccountgiftsettings.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getBusinessAccountStarBalance](https://core.telegram.org/bots/api/methods/getbusinessaccountstarbalance.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [transferBusinessAccountStars](https://core.telegram.org/bots/api/methods/transferbusinessaccountstars.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getBusinessAccountGifts](https://core.telegram.org/bots/api/methods/getbusinessaccountgifts.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getUserGifts](https://core.telegram.org/bots/api/methods/getusergifts.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getChatGifts](https://core.telegram.org/bots/api/methods/getchatgifts.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getUniqueGift](https://core.telegram.org/bots/api/methods/getuniquegift.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [convertGiftToStars](https://core.telegram.org/bots/api/methods/convertgifttostars.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [upgradeGift](https://core.telegram.org/bots/api/methods/upgradegift.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [transferGift](https://core.telegram.org/bots/api/methods/transfergift.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteBusinessAccountGift](https://core.telegram.org/bots/api/methods/deletebusinessaccountgift.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [postStory](https://core.telegram.org/bots/api/methods/poststory.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [repostStory](https://core.telegram.org/bots/api/methods/repoststory.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editStory](https://core.telegram.org/bots/api/methods/editstory.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteStory](https://core.telegram.org/bots/api/methods/deletestory.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [answerWebAppQuery](https://core.telegram.org/bots/api/methods/answerwebappquery.md) | miniapps | typed params, shared transport | integration boundary; workflow/live validation pending |
| [savePreparedInlineMessage](https://core.telegram.org/bots/api/methods/savepreparedinlinemessage.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [savePreparedKeyboardButton](https://core.telegram.org/bots/api/methods/savepreparedkeyboardbutton.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editMessageText](https://core.telegram.org/bots/api/methods/editmessagetext.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editMessageCaption](https://core.telegram.org/bots/api/methods/editmessagecaption.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editMessageMedia](https://core.telegram.org/bots/api/methods/editmessagemedia.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editMessageLiveLocation](https://core.telegram.org/bots/api/methods/editmessagelivelocation.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [stopMessageLiveLocation](https://core.telegram.org/bots/api/methods/stopmessagelivelocation.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editMessageChecklist](https://core.telegram.org/bots/api/methods/editmessagechecklist.md) | business | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editMessageWidgetData](https://core.telegram.org/bots/api/methods/editmessagewidgetdata.md) | miniapps | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editSharedWidgetData](https://core.telegram.org/bots/api/methods/editsharedwidgetdata.md) | miniapps | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editMessageReplyMarkup](https://core.telegram.org/bots/api/methods/editmessagereplymarkup.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [stopPoll](https://core.telegram.org/bots/api/methods/stoppoll.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editEphemeralMessageText](https://core.telegram.org/bots/api/methods/editephemeralmessagetext.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editEphemeralMessageMedia](https://core.telegram.org/bots/api/methods/editephemeralmessagemedia.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editEphemeralMessageCaption](https://core.telegram.org/bots/api/methods/editephemeralmessagecaption.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editEphemeralMessageReplyMarkup](https://core.telegram.org/bots/api/methods/editephemeralmessagereplymarkup.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [approveSuggestedPost](https://core.telegram.org/bots/api/methods/approvesuggestedpost.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [declineSuggestedPost](https://core.telegram.org/bots/api/methods/declinesuggestedpost.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteMessage](https://core.telegram.org/bots/api/methods/deletemessage.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteMessages](https://core.telegram.org/bots/api/methods/deletemessages.md) | administration | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteEphemeralMessage](https://core.telegram.org/bots/api/methods/deleteephemeralmessage.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteMessageReaction](https://core.telegram.org/bots/api/methods/deletemessagereaction.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteAllMessageReactions](https://core.telegram.org/bots/api/methods/deleteallmessagereactions.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendSticker](https://core.telegram.org/bots/api/methods/sendsticker.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getStickerSet](https://core.telegram.org/bots/api/methods/getstickerset.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getCustomEmojiStickers](https://core.telegram.org/bots/api/methods/getcustomemojistickers.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [uploadStickerFile](https://core.telegram.org/bots/api/methods/uploadstickerfile.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [createNewStickerSet](https://core.telegram.org/bots/api/methods/createnewstickerset.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [addStickerToSet](https://core.telegram.org/bots/api/methods/addstickertoset.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setStickerPositionInSet](https://core.telegram.org/bots/api/methods/setstickerpositioninset.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteStickerFromSet](https://core.telegram.org/bots/api/methods/deletestickerfromset.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [replaceStickerInSet](https://core.telegram.org/bots/api/methods/replacestickerinset.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setStickerEmojiList](https://core.telegram.org/bots/api/methods/setstickeremojilist.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setStickerKeywords](https://core.telegram.org/bots/api/methods/setstickerkeywords.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setStickerMaskPosition](https://core.telegram.org/bots/api/methods/setstickermaskposition.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setStickerSetTitle](https://core.telegram.org/bots/api/methods/setstickersettitle.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setStickerSetThumbnail](https://core.telegram.org/bots/api/methods/setstickersetthumbnail.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setCustomEmojiStickerSetThumbnail](https://core.telegram.org/bots/api/methods/setcustomemojistickersetthumbnail.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [deleteStickerSet](https://core.telegram.org/bots/api/methods/deletestickerset.md) | media | typed params, shared transport | integration boundary; workflow/live validation pending |
| [answerInlineQuery](https://core.telegram.org/bots/api/methods/answerinlinequery.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendInvoice](https://core.telegram.org/bots/api/methods/sendinvoice.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [createInvoiceLink](https://core.telegram.org/bots/api/methods/createinvoicelink.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [answerShippingQuery](https://core.telegram.org/bots/api/methods/answershippingquery.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [answerPreCheckoutQuery](https://core.telegram.org/bots/api/methods/answerprecheckoutquery.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getMyStarBalance](https://core.telegram.org/bots/api/methods/getmystarbalance.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getStarTransactions](https://core.telegram.org/bots/api/methods/getstartransactions.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [refundStarPayment](https://core.telegram.org/bots/api/methods/refundstarpayment.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [editUserStarSubscription](https://core.telegram.org/bots/api/methods/edituserstarsubscription.md) | payments | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setPassportDataErrors](https://core.telegram.org/bots/api/methods/setpassportdataerrors.md) | passport | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendGame](https://core.telegram.org/bots/api/methods/sendgame.md) | games | typed params, shared transport | integration boundary; workflow/live validation pending |
| [setGameScore](https://core.telegram.org/bots/api/methods/setgamescore.md) | games | typed params, shared transport | integration boundary; workflow/live validation pending |
| [getGameHighScores](https://core.telegram.org/bots/api/methods/getgamehighscores.md) | games | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendRichMessageDraft](https://core.telegram.org/bots/api/methods/sendrichmessagedraft.md) | core | typed params, shared transport | integration boundary; workflow/live validation pending |
| [sendRichMessage](https://core.telegram.org/bots/api/methods/sendrichmessage.md) | core | typed params, shared transport | existing integration; new routing needs staging |

## Update dispatch

| Update | Default behavior |
| --- | --- |
| message | authorized assistant input |
| edited_message | explicitly ignored |
| channel_post | disabled; opt-in extension handler |
| edited_channel_post | disabled; opt-in extension handler |
| business_connection | disabled; opt-in extension handler |
| business_message | disabled; opt-in extension handler |
| edited_business_message | disabled; opt-in extension handler |
| deleted_business_messages | disabled; opt-in extension handler |
| guest_message | disabled; opt-in extension handler |
| message_reaction | disabled; opt-in extension handler |
| message_reaction_count | disabled; opt-in extension handler |
| inline_query | disabled; opt-in extension handler |
| chosen_inline_result | disabled; opt-in extension handler |
| callback_query | authorized message callback; inline callbacks acknowledged only |
| widget_query | disabled; opt-in extension handler |
| shared_widget_query | disabled; opt-in extension handler |
| shipping_query | disabled; opt-in extension handler |
| pre_checkout_query | disabled; opt-in extension handler |
| purchased_paid_media | disabled; opt-in extension handler |
| poll | disabled; opt-in extension handler |
| poll_answer | disabled; opt-in extension handler |
| my_chat_member | disabled; opt-in extension handler |
| chat_member | disabled; opt-in extension handler |
| chat_join_request | disabled; opt-in extension handler |
| chat_boost | disabled; opt-in extension handler |
| removed_chat_boost | disabled; opt-in extension handler |
| managed_bot | disabled; opt-in extension handler |
| subscription | disabled; opt-in extension handler |
| stopped_message_generation | exact private draft cancellation when preview enabled |
