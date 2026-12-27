package controller

import (
	"errors"
	"net/http"
	"server/domain"
	"server/usecase"
	"strconv"

	"github.com/labstack/echo/v4"
)

type IRoomController interface {
	GetAllRooms(c echo.Context) error
	GetRoom(c echo.Context) error
	CreateRoom(c echo.Context) error
	GetRoomCharacterSettings(c echo.Context) error
	UpdateRoomCharacterSetting(c echo.Context) error
	GetRoomPlayerSeparationPairs(c echo.Context) error
	CreateRoomPlayerSeparationPair(c echo.Context) error
	DeleteRoomPlayerSeparationPair(c echo.Context) error
	DeleteRoom(c echo.Context) error
	CheckRoomPassword(c echo.Context) error
	GetPlayer(c echo.Context) error
	GetPlayers(c echo.Context) error
	CreatePlayer(c echo.Context) error
	UpdatePlayer(c echo.Context) error
	DividePlayerTeam(c echo.Context) error
	DeletePlayer(c echo.Context) error
	DeleteOnePlayer(c echo.Context) error
}

type roomController struct {
	ru usecase.IRoomUsecase
}

type updateRoomCharacterSettingRequest struct {
	Team    *domain.Team `json:"team"`
	Include []uint       `json:"include"`
	Exclude []uint       `json:"exclude"`
}

type roomCharacterSettingResponse struct {
	Team    domain.Team `json:"team"`
	Include []uint      `json:"include"`
	Exclude []uint      `json:"exclude"`
}

type createRoomPlayerSeparationPairRequest struct {
	PlayerAID *uint `json:"player_a_id"`
	PlayerBID *uint `json:"player_b_id"`
}

type roomPlayerSeparationPairResponse struct {
	ID        uint `json:"id"`
	PlayerAID uint `json:"player_a_id"`
	PlayerBID uint `json:"player_b_id"`
}

func NewRoomController(ru usecase.IRoomUsecase) IRoomController {
	return &roomController{ru}
}

func (rc *roomController) GetAllRooms(c echo.Context) error {
	roomRes, err := rc.ru.GetAllRooms()
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusOK, roomRes)
}

func (rc *roomController) GetRoom(c echo.Context) error {
	roomName := c.QueryParam("room")
	roomRes, err := rc.ru.GetRoom(roomName)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusOK, roomRes)
}

func (rc *roomController) CreateRoom(c echo.Context) error {
	room := domain.Room{}
	if err := c.Bind(&room); err != nil {
		return c.JSON(http.StatusBadRequest, err.Error())
	}
	roomRes, err := rc.ru.CreateRoom(room)
	if err != nil {
		if errors.Is(err, usecase.ErrRoomAlreadyExists) {
			return c.JSON(http.StatusConflict, err.Error())
		}
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusCreated, roomRes)
}

func (rc *roomController) GetRoomCharacterSettings(c echo.Context) error {
	roomName := c.QueryParam("room")
	settings, err := rc.ru.GetRoomCharacterSettings(roomName)
	if err != nil {
		if errors.Is(err, usecase.ErrRoomNotFound) {
			return c.JSON(http.StatusNotFound, err.Error())
		}
		return c.JSON(http.StatusInternalServerError, err.Error())
	}

	responses := make([]roomCharacterSettingResponse, 0, len(settings))
	for _, setting := range settings {
		include := setting.Include
		if include == nil {
			include = []uint{}
		}
		exclude := setting.Exclude
		if exclude == nil {
			exclude = []uint{}
		}
		responses = append(responses, roomCharacterSettingResponse{
			Team:    setting.Team,
			Include: include,
			Exclude: exclude,
		})
	}

	return c.JSON(http.StatusOK, responses)
}

func (rc *roomController) UpdateRoomCharacterSetting(c echo.Context) error {
	roomName := c.QueryParam("room")
	request := updateRoomCharacterSettingRequest{}
	if err := c.Bind(&request); err != nil {
		return c.JSON(http.StatusBadRequest, err.Error())
	}
	if request.Team == nil || request.Include == nil || request.Exclude == nil {
		return c.JSON(http.StatusBadRequest, "team, include, and exclude are required")
	}

	setting := domain.RoomCharacterSetting{
		Team:    *request.Team,
		Include: request.Include,
		Exclude: request.Exclude,
	}
	if err := rc.ru.UpdateRoomCharacterSetting(setting, roomName); err != nil {
		switch {
		case errors.Is(err, usecase.ErrInvalidTeam):
			return c.JSON(http.StatusBadRequest, err.Error())
		case errors.Is(err, usecase.ErrRoomNotFound),
			errors.Is(err, usecase.ErrRoomCharacterSettingNotFound):
			return c.JSON(http.StatusNotFound, err.Error())
		default:
			return c.JSON(http.StatusInternalServerError, err.Error())
		}
	}

	return c.NoContent(http.StatusNoContent)
}

func (rc *roomController) GetRoomPlayerSeparationPairs(c echo.Context) error {
	roomName := c.QueryParam("room")
	pairs, err := rc.ru.GetRoomPlayerSeparationPairs(roomName)
	if err != nil {
		if errors.Is(err, usecase.ErrRoomNotFound) {
			return c.JSON(http.StatusNotFound, err.Error())
		}
		return c.JSON(http.StatusInternalServerError, err.Error())
	}

	responses := make([]roomPlayerSeparationPairResponse, 0, len(pairs))
	for _, pair := range pairs {
		responses = append(responses, roomPlayerSeparationPairResponse{
			ID:        pair.ID,
			PlayerAID: pair.PlayerAID,
			PlayerBID: pair.PlayerBID,
		})
	}
	return c.JSON(http.StatusOK, responses)
}

func (rc *roomController) CreateRoomPlayerSeparationPair(c echo.Context) error {
	roomName := c.QueryParam("room")
	request := createRoomPlayerSeparationPairRequest{}
	if err := c.Bind(&request); err != nil {
		return c.JSON(http.StatusBadRequest, err.Error())
	}
	if request.PlayerAID == nil || request.PlayerBID == nil {
		return c.JSON(http.StatusBadRequest, "player_a_id and player_b_id are required")
	}

	pair, err := rc.ru.CreateRoomPlayerSeparationPair(domain.RoomPlayerSeparationPair{
		PlayerAID: *request.PlayerAID,
		PlayerBID: *request.PlayerBID,
	}, roomName)
	if err != nil {
		switch {
		case errors.Is(err, usecase.ErrInvalidPlayerSeparationPair):
			return c.JSON(http.StatusBadRequest, err.Error())
		case errors.Is(err, usecase.ErrRoomPlayerSeparationPairAlreadyExists),
			errors.Is(err, usecase.ErrPlayerAlreadyInSeparationPair):
			return c.JSON(http.StatusConflict, err.Error())
		case errors.Is(err, usecase.ErrRoomNotFound):
			return c.JSON(http.StatusNotFound, err.Error())
		default:
			return c.JSON(http.StatusInternalServerError, err.Error())
		}
	}

	return c.JSON(http.StatusCreated, roomPlayerSeparationPairResponse{
		ID:        pair.ID,
		PlayerAID: pair.PlayerAID,
		PlayerBID: pair.PlayerBID,
	})
}

func (rc *roomController) DeleteRoomPlayerSeparationPair(c echo.Context) error {
	roomName := c.QueryParam("room")
	pairIDValue := c.QueryParam("id")
	pairID, err := strconv.ParseUint(pairIDValue, 10, 64)
	if err != nil || pairID == 0 {
		return c.JSON(http.StatusBadRequest, "id must be a positive integer")
	}

	if err := rc.ru.DeleteRoomPlayerSeparationPair(uint(pairID), roomName); err != nil {
		switch {
		case errors.Is(err, usecase.ErrRoomNotFound),
			errors.Is(err, usecase.ErrRoomPlayerSeparationPairNotFound):
			return c.JSON(http.StatusNotFound, err.Error())
		default:
			return c.JSON(http.StatusInternalServerError, err.Error())
		}
	}
	return c.NoContent(http.StatusNoContent)
}

func (rc *roomController) DeleteRoom(c echo.Context) error {
	// roomName := c.Param("room")
	roomName := c.QueryParam("room")

	err := rc.ru.DeleteRoom(roomName)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.NoContent(http.StatusNoContent)
}

func (rc *roomController) CheckRoomPassword(c echo.Context) error {
	roomName := c.QueryParam("room")
	password := c.QueryParam("password")
	roomPasswordRes, err := rc.ru.CheckRoomPassword(roomName, password)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusOK, roomPasswordRes)
}

func parsePlayerID(value string) (uint, error) {
	id, err := strconv.ParseUint(value, 10, strconv.IntSize)
	if err != nil || id == 0 {
		return 0, echo.NewHTTPError(http.StatusBadRequest, "invalid playerId")
	}
	return uint(id), nil
}

func (rc *roomController) GetPlayer(c echo.Context) error {
	roomName := c.QueryParam("room")
	playerID, err := parsePlayerID(c.QueryParam("playerId"))
	if err != nil {
		return err
	}
	playerRes, err := rc.ru.GetPlayer(roomName, playerID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusOK, playerRes)
}

func (rc *roomController) GetPlayers(c echo.Context) error {
	roomName := c.QueryParam("room")
	// 前の変更　チームいらんくね？
	// team := c.QueryParam("team")
	// teamNumber, _ := strconv.Atoi(team)
	playersReses, err := rc.ru.GetPlayers(roomName)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusOK, playersReses)
}

func (rc *roomController) CreatePlayer(c echo.Context) error {
	roomName := c.QueryParam("room")
	player := domain.Player{}
	if err := c.Bind(&player); err != nil {
		return c.JSON(http.StatusBadRequest, err.Error())
	}
	playerRes, err := rc.ru.CreatePlayer(player, roomName)
	if err != nil {
		if errors.Is(err, usecase.ErrPlayerAlreadyExists) {
			return c.JSON(http.StatusConflict, err.Error())
		}
		return c.JSON(http.StatusInternalServerError, err.Error())
	}

	return c.JSON(http.StatusCreated, playerRes)
}

func (rc *roomController) UpdatePlayer(c echo.Context) error {
	roomName := c.QueryParam("room")
	playerID, err := parsePlayerID(c.QueryParam("playerId"))
	if err != nil {
		return err
	}
	player := domain.Player{}
	//リクエストボディの内容をplayerに詰める。{"team":0}ならこれだけがplayerに入り、nameは空
	if err := c.Bind(&player); err != nil {
		return c.JSON(http.StatusBadRequest, err.Error())
	}
	playerRes, err := rc.ru.UpdatePlayer(player, roomName, playerID)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	// TODO: 空文字の名前更新を防ぐバリデーションなどは別途検討
	return c.JSON(http.StatusOK, playerRes)
}

func (rc *roomController) DividePlayerTeam(c echo.Context) error {
	roomName := c.QueryParam("room")
	//updateなのに&Bindしなくていいの？
	// cell := domain.Cell{}
	// if err := c.Bind(&cell); err != nil {
	// 	return c.JSON(http.StatusBadRequest, err.Error())
	// }
	playerReses, err := rc.ru.DividePlayerTeam(roomName)
	if err != nil {
		if errors.Is(err, usecase.ErrInvalidTeamSeparationPair) {
			return c.JSON(http.StatusBadRequest, err.Error())
		}
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.JSON(http.StatusOK, playerReses)
}

func (rc *roomController) DeletePlayer(c echo.Context) error {
	// roomName := c.Param("room")
	roomName := c.QueryParam("room")

	err := rc.ru.DeletePlayer(roomName)
	if err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.NoContent(http.StatusNoContent)
}

func (rc *roomController) DeleteOnePlayer(c echo.Context) error {
	roomName := c.QueryParam("room")
	playerID, err := parsePlayerID(c.QueryParam("playerId"))
	if err != nil {
		return err
	}
	if err := rc.ru.DeleteOnePlayer(roomName, playerID); err != nil {
		return c.JSON(http.StatusInternalServerError, err.Error())
	}
	return c.NoContent(http.StatusNoContent)
}
